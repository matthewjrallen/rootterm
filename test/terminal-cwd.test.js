const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const { terminalCwd, changeDirectoryCommand } = require('../lib/terminal-cwd');

const root = path.resolve('workspace', 'project');

test('uses the first workspace folder for unset, empty and invalid settings', () => {
  for (const setting of [undefined, '', '  ', 42]) {
    assert.equal(terminalCwd(root, setting), root);
  }
});

test('resolves relative settings and accepts absolute settings', () => {
  const cwd = path.join(root, 'packages', 'App One');
  assert.equal(terminalCwd(root, 'packages/App One'), cwd);
  assert.equal(terminalCwd(root, cwd), cwd);
});

test('defers settings variables to VS Code', () => {
  assert.equal(terminalCwd(root, '${workspaceFolder}/packages'), undefined);
});

test('selects a directory command for supported shells by platform', () => {
  for (const shell of ['bash', 'zsh', 'fish']) {
    assert.equal(
      changeDirectoryCommand('/project/Café App', shell, 'linux'),
      'cd "/project/Café App"',
    );
  }
  assert.equal(
    changeDirectoryCommand('C:\\Café App', 'pwsh', 'win32'),
    "Set-Location -LiteralPath 'C:\\Café App'",
  );
  assert.equal(changeDirectoryCommand('/project', 'cmd', 'win32'), undefined);
  assert.equal(
    changeDirectoryCommand('C:\\project', 'bash', 'win32'),
    undefined,
  );
});

test('skips paths that cannot be passed safely to automatic directory adjustment', () => {
  for (const cwd of [
    '/with[brackets]',
    '/with"quote',
    '/with\nnewline',
    '/with\u001bcontrol',
    '/with$dollar',
  ]) {
    assert.equal(changeDirectoryCommand(cwd, 'bash', 'darwin'), undefined);
    assert.equal(changeDirectoryCommand(cwd, 'pwsh', 'darwin'), undefined);
  }
  assert.equal(changeDirectoryCommand('Env:/PATH', 'pwsh', 'win32'), undefined);
});
