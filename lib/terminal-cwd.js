const path = require('path');

function terminalCwd(workspacePath, configuredCwd) {
  if (typeof configuredCwd !== 'string' || !configuredCwd.trim()) {
    return workspacePath;
  }

  return path.isAbsolute(configuredCwd)
    ? configuredCwd
    : path.resolve(workspacePath, configuredCwd);
}

module.exports = { terminalCwd };
