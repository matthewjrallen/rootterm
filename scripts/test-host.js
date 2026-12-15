const { mkdtemp, mkdir, rm, writeFile } = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { promisify } = require('node:util');
const { execFile } = require('node:child_process');
const {
  downloadAndUnzipVSCode,
  resolveCliArgsFromVSCodeExecutablePath,
  runTests,
} = require('@vscode/test-electron');

async function main() {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'rootterm-test-'));
  try {
    const workspace = path.join(directory, 'workspace');
    const profile = path.join(directory, 'profile');
    const extensions = path.join(directory, 'extensions');
    await mkdir(path.join(workspace, 'App One'), { recursive: true });
    await mkdir(path.join(workspace, '.vscode'));
    await writeFile(
      path.join(workspace, '.vscode', 'settings.json'),
      JSON.stringify({
        'terminal.integrated.cwd': 'App One',
        'terminal.integrated.shellIntegration.enabled': true,
        'terminal.integrated.defaultProfile.osx': 'zsh',
        'terminal.integrated.defaultProfile.linux': 'bash',
        'terminal.integrated.defaultProfile.windows': 'PowerShell',
      }),
    );

    const vscodeExecutablePath =
      process.env.VSCODE_EXECUTABLE ||
      (await downloadAndUnzipVSCode(process.env.VSCODE_VERSION || 'stable'));
    const args = ['--user-data-dir', profile, '--extensions-dir', extensions];
    let extensionDevelopmentPath = path.resolve(__dirname, '..');
    if (process.env.ROOTTERM_VSIX) {
      const [cli, ...cliArgs] = resolveCliArgsFromVSCodeExecutablePath(
        vscodeExecutablePath,
        { reuseMachineInstall: true },
      );
      await promisify(execFile)(
        cli,
        [
          ...cliArgs,
          ...args,
          '--install-extension',
          path.resolve(process.env.ROOTTERM_VSIX),
        ],
        {
          shell: process.platform === 'win32',
        },
      );
      extensionDevelopmentPath = path.join(directory, 'test-driver');
      await mkdir(extensionDevelopmentPath);
      await writeFile(
        path.join(extensionDevelopmentPath, 'package.json'),
        JSON.stringify({
          name: 'rootterm-test-driver',
          publisher: 'rootterm-tests',
          version: '0.0.1',
          engines: { vscode: '^1.99.0' },
        }),
      );
    }

    await runTests({
      vscodeExecutablePath,
      extensionDevelopmentPath,
      extensionTestsPath: path.resolve(__dirname, '../test/host-suite.js'),
      launchArgs: [
        ...args,
        workspace,
        '--disable-workspace-trust',
        '--skip-welcome',
        '--skip-release-notes',
      ],
    });
  } finally {
    await rm(directory, { recursive: true, force: true, maxRetries: 5 });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
