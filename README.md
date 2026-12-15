# RootTerm

<img src="./assets/icon.png" alt="RootTerm icon" width="96" />

RootTerm opens a VS Code integrated terminal at a directory you choose for your
workspace. In a multi-root workspace it reads the setting for the first folder
in the workspace list.

## Install

Search for **RootTerm** by **matthewjrallen** in VS Code Extensions, or install
`matthewjrallen.rootterm` from the Visual Studio Marketplace. For an offline
installation, download the VSIX from
[GitHub Releases](https://github.com/matthewjrallen/rootterm/releases) and run
**Extensions: Install from VSIX…** from the Command Palette.

## Use RootTerm

1. Open a trusted workspace folder in desktop VS Code.
2. To choose a project subdirectory, add this to your workspace or folder settings.

   ```json
   {
     "terminal.integrated.cwd": "packages/app"
   }
   ```

3. Open the Command Palette and run **RootTerm: Open Terminal**
   (`rootTerm.openTerminal`).

`terminal.integrated.cwd` is a built-in VS Code setting. Use an existing absolute
path or a path relative to the first workspace folder. With the setting absent
or blank, the command opens at that folder. VS Code handles settings containing
variables such as `${workspaceFolder}`.

When a directory is configured, RootTerm can also adjust newly opened integrated
terminals, including those created from the terminal panel. It waits up to
1.5 seconds for shell integration to report a working directory and adjusts
only a supported terminal that has received no input and has no explicit start
directory. If the terminal already starts in the configured directory, there is
nothing to adjust. For paths containing shell syntax or terminals without working
shell integration, use **RootTerm: Open Terminal** to set the directory at launch.

## Requirements

Desktop VS Code 1.99 or later on macOS, Windows, or Linux, with an open, trusted
workspace folder. Automatic adjustment supports bash, zsh and fish on macOS and
Linux, and PowerShell on all three systems, when VS Code shell integration
reports a working directory in the workspace's filesystem. Web and virtual
workspaces are unsupported.

## Feedback and licence

Use [GitHub Issues](https://github.com/matthewjrallen/rootterm/issues/new/choose)
for bugs and feature requests. Follow the
[security reporting instructions](https://github.com/matthewjrallen/rootterm/security/policy)
for vulnerabilities. RootTerm is distributed under the [MIT licence](LICENSE).
