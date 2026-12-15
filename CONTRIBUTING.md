# Contributing

Install Node.js 22 or later, then run:

```sh
npm ci
npm run build
npm run lint
npm test
npm run test:host
npm run package
```

On Linux, run the host tests with `xvfb-run -a npm run test:host` if you have no
graphical display. Set `VSCODE_EXECUTABLE` to use an installed desktop VS Code
executable, or set `VSCODE_VERSION` to test a specific downloadable version.
Set `ROOTTERM_VSIX` to test the ZIP-format package installed into an isolated
extensions directory.

Open the project in VS Code and press F5 to start the Extension Development Host.
Open a trusted workspace, set `terminal.integrated.cwd`, then try the RootTerm
command and the regular new terminal button. Try a workspace in Restricted Mode
and a terminal with shell integration disabled when reviewing terminal changes.

Use `npm run format` to apply the project formatting. Follow the branch and
review conventions in [AGENTS.md](AGENTS.md). Include a changelog entry for
user-visible changes and describe how you verified behavior in your pull request.
