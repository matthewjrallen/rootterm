const vscode = require('vscode');
const { terminalCwd } = require('./lib/terminal-cwd');

function openTerminal() {
  const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
  if (!workspaceFolder) {
    vscode.window.showErrorMessage('RootTerm requires an open workspace folder.');
    return;
  }

  const configuredCwd = vscode.workspace
    .getConfiguration('terminal.integrated', workspaceFolder.uri)
    .get('cwd');
  const terminal = vscode.window.createTerminal({
    cwd: terminalCwd(workspaceFolder.uri.fsPath, configuredCwd)
  });
  terminal.show();
}

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand('rootTerm.openTerminal', openTerminal)
  );
}

function deactivate() {}

module.exports = { activate, deactivate };
