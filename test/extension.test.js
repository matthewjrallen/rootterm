const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = readFileSync(require.resolve('../extension'), 'utf8');

function fixture({ trusted = true, setting = 'App One' } = {}) {
  const handlers = {};
  const commands = [];
  const timers = new Map();
  const uri = (fsPath) => ({ fsPath, scheme: 'file', authority: '' });
  const root = path.resolve('workspace');
  const events = Object.fromEntries(
    [
      'onDidOpenTerminal',
      'onDidCloseTerminal',
      'onDidStartTerminalShellExecution',
      'onDidChangeTerminalShellIntegration',
      'onDidChangeTerminalState',
    ].map((event) => [event, (handler) => (handlers[event] = handler)]),
  );
  const vscode = {
    workspace: {
      isTrusted: trusted,
      workspaceFolders: [{ uri: uri(root) }],
      getConfiguration: () => ({ get: () => setting }),
    },
    window: events,
    commands: { registerCommand: () => {} },
  };
  const module = { exports: {} };
  vm.runInNewContext(source, {
    module,
    require: (id) =>
      id === 'vscode'
        ? vscode
        : require(id === './lib/terminal-cwd' ? '../lib/terminal-cwd' : id),
    setTimeout: (callback) => {
      const handle = Symbol();
      timers.set(handle, callback);
      return handle;
    },
    clearTimeout: (handle) => timers.delete(handle),
  });
  module.exports.activate({ subscriptions: [] });
  const terminal = {
    creationOptions: {},
    state: {
      shell: process.platform === 'win32' ? 'pwsh' : 'bash',
      isInteractedWith: false,
    },
  };
  const reportCwd = (cwd = root) => {
    terminal.shellIntegration = {
      cwd: uri(cwd),
      executeCommand: (command) => commands.push(command),
    };
    handlers.onDidChangeTerminalShellIntegration({ terminal });
  };
  return {
    handlers,
    commands,
    timers,
    terminal,
    reportCwd,
    root,
    deactivate: module.exports.deactivate,
  };
}

test('automatically adjusts a newly opened terminal once when its cwd differs', () => {
  const { handlers, commands, timers, terminal, reportCwd, root } = fixture();
  handlers.onDidOpenTerminal(terminal);
  reportCwd();
  reportCwd();
  const expectedCwd = path.join(root, 'App One');
  assert.deepEqual(commands, [
    process.platform === 'win32'
      ? `Set-Location -LiteralPath '${expectedCwd}'`
      : `cd "${expectedCwd}"`,
  ]);
  assert.equal(timers.size, 0);
});

test('skips untrusted workspaces, explicitly configured terminals and matching paths', () => {
  const untrusted = fixture({ trusted: false });
  untrusted.handlers.onDidOpenTerminal(untrusted.terminal);
  untrusted.reportCwd();
  assert.deepEqual(untrusted.commands, []);

  const explicit = fixture();
  explicit.terminal.creationOptions.cwd = explicit.root;
  explicit.handlers.onDidOpenTerminal(explicit.terminal);
  explicit.reportCwd();
  assert.deepEqual(explicit.commands, []);

  const same = fixture();
  same.handlers.onDidOpenTerminal(same.terminal);
  same.reportCwd(path.join(same.root, 'App One'));
  assert.deepEqual(same.commands, []);
});

test('close, input, command execution, timeout and deactivation cancel pending work', () => {
  for (const cancel of [
    ({ handlers, terminal }) => handlers.onDidCloseTerminal(terminal),
    ({ handlers, terminal }) => {
      terminal.state.isInteractedWith = true;
      handlers.onDidChangeTerminalState(terminal);
    },
    ({ handlers, terminal }) =>
      handlers.onDidStartTerminalShellExecution({ terminal }),
    ({ timers }) => timers.values().next().value(),
    ({ deactivate }) => deactivate(),
  ]) {
    const state = fixture();
    state.handlers.onDidOpenTerminal(state.terminal);
    assert.equal(state.timers.size, 1);
    cancel(state);
    state.reportCwd();
    assert.deepEqual(state.commands, []);
    assert.equal(state.timers.size, 0);
  }
});
