# RootTerm

RootTerm adds the **RootTerm: Open Terminal** command. The command reads
`terminal.integrated.cwd` from the workspace's `.vscode/settings.json` and opens
a terminal at that location.

Configure a project terminal root with either an absolute path:

```json
{
	"terminal.integrated.cwd": "/path/to/project"
}
```

or a path relative to the workspace folder:

```json
{
	"terminal.integrated.cwd": "packages/app"
}
```

If the setting is absent or empty, RootTerm opens the terminal at the workspace
folder.

RootTerm also applies this to terminals opened without the command — using the
"+" button, a keybinding, or a split — by `cd`-ing them into the configured
root as soon as they open, but only if they aren't already there. When shell
integration is available, RootTerm checks the terminal's real working
directory first and skips the `cd` if it already matches.
