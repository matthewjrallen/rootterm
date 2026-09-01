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