const assert = require('node:assert/strict');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const vscode = require('vscode');

async function waitForCwd(terminal, expected) {
  for (let attempt = 0; attempt < 150; attempt += 1) {
    const cwd = terminal.shellIntegration?.cwd;
    if (cwd && path.relative(cwd.fsPath, expected) === '') {
      return;
    }
    await delay(100);
  }
  throw new Error(
    `Expected ${expected}, got ${terminal.shellIntegration?.cwd?.fsPath ?? 'no shell integration'}`,
  );
}

async function run() {
  const root = vscode.workspace.workspaceFolders[0].uri.fsPath;
  const expected = path.join(root, 'App One');
  const extension = vscode.extensions.getExtension('matthewjrallen.rootterm');
  assert.ok(extension, 'RootTerm is available in the desktop extension host');
  await extension.activate();

  const opened = new Promise((resolve) => {
    const disposable = vscode.window.onDidOpenTerminal((terminal) => {
      disposable.dispose();
      resolve(terminal);
    });
  });
  await vscode.commands.executeCommand('rootTerm.openTerminal');
  const explicit = await opened;
  try {
    assert.equal(path.relative(explicit.creationOptions.cwd, expected), '');
    await waitForCwd(explicit, expected);
    console.log(
      'PASS: RootTerm command opens a real shell at the configured directory',
    );
  } finally {
    explicit.dispose();
  }

  const normal = vscode.window.createTerminal({ name: 'RootTerm host test' });
  const custom = vscode.window.createTerminal({
    name: 'Explicit cwd',
    cwd: root,
  });
  try {
    await waitForCwd(normal, expected);
    await waitForCwd(custom, root);
    console.log(
      'PASS: Default cwd and explicitly supplied cwd are respected by the extension host',
    );
  } finally {
    normal.dispose();
    custom.dispose();
  }
}

module.exports = { run };
