# Changelog

## 1.0.0

- Open an integrated terminal at the configured workspace directory with **RootTerm: Open Terminal**.
- Adjust newly opened terminals when a supported shell reports a different working directory.
- Restrict automatic adjustment to trusted workspaces and skip terminals that have already received input.
- Use shell-appropriate directory changes and skip paths that are unsafe to pass as shell text.
