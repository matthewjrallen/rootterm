const vscode = require("vscode");
const path = require("path");
const { terminalCwd } = require("./lib/terminal-cwd");

// Terminals waiting on shell integration to report their real cwd, keyed by terminal.
const pendingTerminals = new Map();

function resolveCwd(workspaceFolder) {
	const configuredCwd = vscode.workspace
		.getConfiguration("terminal.integrated", workspaceFolder.uri)
		.get("cwd");
	return {
		configuredCwd,
		cwd: terminalCwd(workspaceFolder.uri.fsPath, configuredCwd),
	};
}

function cwdMatches(currentUri, desiredCwd) {
	return (
		Boolean(currentUri) &&
		path.resolve(currentUri.fsPath) === path.resolve(desiredCwd)
	);
}

function applyCwd(terminal, cwd) {
	terminal.sendText(`cd "${cwd}"`, true);
}

function openTerminal() {
	const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
	if (!workspaceFolder) {
		vscode.window.showErrorMessage(
			"RootTerm requires an open workspace folder.",
		);
		return;
	}

	const terminal = vscode.window.createTerminal({
		cwd: resolveCwd(workspaceFolder).cwd,
	});
	terminal.show();
}

// Redirects terminals opened outside the RootTerm command (e.g. the "+" button) to the configured root,
// but only if they aren't already there.
function handleTerminalOpened(terminal) {
	const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
	if (!workspaceFolder || terminal.creationOptions?.cwd) {
		return;
	}

	const { configuredCwd, cwd } = resolveCwd(workspaceFolder);
	if (!configuredCwd) {
		return;
	}

	if (terminal.shellIntegration) {
		if (!cwdMatches(terminal.shellIntegration.cwd, cwd)) {
			applyCwd(terminal, cwd);
		}
		return;
	}

	if (!vscode.window.onDidChangeTerminalShellIntegration) {
		// No shell integration API available; fall back to a blind `cd`.
		applyCwd(terminal, cwd);
		return;
	}

	// Give shell integration a moment to report the real cwd before falling back to a blind `cd`.
	const timeout = setTimeout(() => {
		pendingTerminals.delete(terminal);
		applyCwd(terminal, cwd);
	}, 1500);
	pendingTerminals.set(terminal, { cwd, timeout });
}

function handleShellIntegrationChange(event) {
	const pending = pendingTerminals.get(event.terminal);
	if (!pending) {
		return;
	}

	pendingTerminals.delete(event.terminal);
	clearTimeout(pending.timeout);

	if (!cwdMatches(event.terminal.shellIntegration?.cwd, pending.cwd)) {
		applyCwd(event.terminal, pending.cwd);
	}
}

function handleTerminalClosed(terminal) {
	const pending = pendingTerminals.get(terminal);
	if (pending) {
		clearTimeout(pending.timeout);
		pendingTerminals.delete(terminal);
	}
}

function activate(context) {
	context.subscriptions.push(
		vscode.commands.registerCommand("rootTerm.openTerminal", openTerminal),
		vscode.window.onDidOpenTerminal(handleTerminalOpened),
		vscode.window.onDidCloseTerminal(handleTerminalClosed),
	);

	if (vscode.window.onDidChangeTerminalShellIntegration) {
		context.subscriptions.push(
			vscode.window.onDidChangeTerminalShellIntegration(
				handleShellIntegrationChange,
			),
		);
	}
}

function deactivate() {}

module.exports = { activate, deactivate };
