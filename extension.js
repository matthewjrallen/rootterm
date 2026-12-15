const vscode = require('vscode');
const path = require('node:path');
const { changeDirectoryCommand, terminalCwd } = require('./lib/terminal-cwd');

/** @param {vscode.WorkspaceFolder} folder */
function configuredCwd(folder) {
  return vscode.workspace
    .getConfiguration('terminal.integrated', folder.uri)
    .get('cwd');
}

function openTerminal() {
  const folder = vscode.workspace.workspaceFolders?.[0];
  if (!folder) {
    vscode.window.showErrorMessage(
      'RootTerm requires an open workspace folder.',
    );
    return;
  }
  vscode.window
    .createTerminal({
      cwd: terminalCwd(folder.uri.fsPath, configuredCwd(folder)),
    })
    .show();
}

/** @type {Map<vscode.Terminal, NodeJS.Timeout>} */
const pendingTerminals = new Map();

/** @param {vscode.Terminal} terminal */
function stopWatching(terminal) {
  clearTimeout(pendingTerminals.get(terminal));
  pendingTerminals.delete(terminal);
}

/** @param {vscode.Terminal} terminal */
function adjustTerminal(terminal) {
  const integration = terminal.shellIntegration;
  const current = integration?.cwd;
  if (
    !pendingTerminals.has(terminal) ||
    !integration ||
    !current ||
    !terminal.state.shell
  ) {
    return;
  }

  stopWatching(terminal);
  const folder = vscode.workspace.workspaceFolders?.[0];
  if (
    !vscode.workspace.isTrusted ||
    !folder ||
    terminal.state.isInteractedWith ||
    current.scheme !== folder.uri.scheme ||
    current.authority !== folder.uri.authority
  ) {
    return;
  }

  const configured = configuredCwd(folder);
  if (typeof configured !== 'string' || !configured.trim()) {
    return;
  }

  const cwd = terminalCwd(folder.uri.fsPath, configured);
  if (!cwd || path.relative(current.fsPath, cwd) === '') {
    return;
  }

  const command = changeDirectoryCommand(cwd, terminal.state.shell);
  if (command) {
    integration.executeCommand(command);
  }
}

/** @param {vscode.Terminal} terminal */
function watchTerminal(terminal) {
  const folder = vscode.workspace.workspaceFolders?.[0];
  const options = terminal.creationOptions;
  if (
    !vscode.workspace.isTrusted ||
    !folder ||
    !configuredCwd(folder) ||
    'pty' in options ||
    options.cwd !== undefined ||
    options.isTransient
  ) {
    return;
  }

  // This timeout only ends observation. It never sends input to a terminal.
  pendingTerminals.set(
    terminal,
    setTimeout(() => stopWatching(terminal), 1500),
  );
  adjustTerminal(terminal);
}

/** @param {vscode.ExtensionContext} context */
function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand('rootTerm.openTerminal', openTerminal),
    vscode.window.onDidOpenTerminal(watchTerminal),
    vscode.window.onDidCloseTerminal(stopWatching),
    vscode.window.onDidStartTerminalShellExecution(({ terminal }) =>
      stopWatching(terminal),
    ),
    vscode.window.onDidChangeTerminalShellIntegration(({ terminal }) =>
      adjustTerminal(terminal),
    ),
    vscode.window.onDidChangeTerminalState((terminal) => {
      if (terminal.state.isInteractedWith) {
        stopWatching(terminal);
      } else {
        adjustTerminal(terminal);
      }
    }),
  );
}

function deactivate() {
  for (const terminal of pendingTerminals.keys()) {
    stopWatching(terminal);
  }
}

module.exports = { activate, deactivate };
