const path = require('path');
const test = require('node:test');
const assert = require('node:assert/strict');
const { terminalCwd } = require('../lib/terminal-cwd');

test('uses the workspace folder when terminal.integrated.cwd is unset', () => {
  assert.equal(terminalCwd('/workspace/project'), '/workspace/project');
});

test('resolves a relative terminal.integrated.cwd from the workspace folder', () => {
  assert.equal(
    terminalCwd('/workspace/project', 'packages/app'),
    path.join('/workspace/project', 'packages/app')
  );
});

test('preserves an absolute terminal.integrated.cwd', () => {
  assert.equal(terminalCwd('/workspace/project', '/tmp/project'), '/tmp/project');
});
