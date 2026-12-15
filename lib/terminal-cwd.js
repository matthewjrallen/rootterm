const path = require('node:path');

/**
 * @param {string} workspacePath
 * @param {unknown} configuredCwd
 */
function terminalCwd(workspacePath, configuredCwd) {
  if (typeof configuredCwd !== 'string' || !configuredCwd.trim()) {
    return workspacePath;
  }

  if (/\$\{[^}]+\}/.test(configuredCwd)) {
    // With no explicit cwd, VS Code can resolve its own setting variables.
    return undefined;
  }

  return path.isAbsolute(configuredCwd)
    ? configuredCwd
    : path.resolve(workspacePath, configuredCwd);
}

/**
 * Reject paths with shell syntax or control characters before constructing a command.
 * The explicit RootTerm command passes paths directly as terminal creation options.
 * @param {string} cwd
 * @param {string} shell
 * @param {NodeJS.Platform} platform
 */
function changeDirectoryCommand(cwd, shell, platform = process.platform) {
  if (/[^\p{L}\p{M}\p{N} _./\\:()-]/u.test(cwd)) {
    return undefined;
  }

  if (shell === 'pwsh' || shell === 'powershell') {
    // On Windows, accept filesystem drive and UNC paths only, not PowerShell providers.
    if (
      platform === 'win32' &&
      !/^(?:[a-z]:[\\/]|\\\\[^\\]+\\[^\\]+)/i.test(cwd)
    ) {
      return undefined;
    }
    return `Set-Location -LiteralPath '${cwd}'`;
  }

  if (
    platform !== 'win32' &&
    !cwd.includes('\\') &&
    ['bash', 'zsh', 'fish'].includes(shell)
  ) {
    return `cd "${cwd}"`;
  }

  return undefined;
}

module.exports = { terminalCwd, changeDirectoryCommand };
