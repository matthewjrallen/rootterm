# RootTerm contributor instructions

- Use Semantic Versioning. Keep `main` stable.
- Create a separate branch for each feature or bug fix. Use `release/x.y.z`
  for release preparation.
- Open a pull request before merging into `main`, and assign it to
  `matthewjrallen`. Keep review changes on the pull request branch.
- Keep the manifest and lockfile versions in sync and update `CHANGELOG.md`
  for every release. Document user-visible changes in the README.
- Run the build, lint, type check, unit and extension-host tests, and VSIX
  packaging checks before review. Keep release archives out of source control.
- Create an annotated tag prefixed with `v` on the approved release commit on
  `main`. Pushing a release tag triggers GitHub and Marketplace publication.
  Obtain explicit approval before merging a release PR or pushing its tag.
- Use Marketplace Trusted Publishing through GitHub Actions OIDC. See
  [RELEASING.md](RELEASING.md) for setup and retries.
