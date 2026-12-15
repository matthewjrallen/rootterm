# Releasing RootTerm

## One-time setup

1. Confirm ownership and licensing for the source and artwork. Review the
   repository history before approving public visibility. Remove the outdated
   VSIX from the legacy `Major` release after approving its retirement. That
   copy still contains the pre-fix terminal code.
2. In [Visual Studio Marketplace publisher management](https://marketplace.visualstudio.com/manage),
   confirm that you can manage the publisher `matthewjrallen` and can publish
   under `rootterm`. If a different publisher is required, update the manifest,
   install instructions and host test extension ID before approval.
3. In the repository's **Settings → Environments**, confirm `marketplace`
   allows deployments only from tags matching `v*`. In the publisher's **Trusted Publishing** settings, create a policy with these
   values. No publishing secret is required.

   | Field            | Value          |
   | ---------------- | -------------- |
   | Policy name      | RootTerm       |
   | Repository owner | matthewjrallen |
   | Repository       | rootterm       |
   | Workflow file    | publish.yml    |
   | Environment      | marketplace    |

   If the repository is still private, the first successful workflow must
   exchange its token within 48 hours of policy creation.

   See the [Marketplace Trusted Publishing guide](https://code.visualstudio.com/api/working-with-extensions/publishing-extension#trusted-publishing).

## Publish 1.0.0 after approval

After CI passes, merge the assigned release PR. Make the repository public in
GitHub settings when approved so the release and README assets are accessible.
Enable private vulnerability reporting in the repository's security settings.

From a local checkout:

```sh
git switch main
git pull --ff-only origin main
git tag -a v1.0.0 -m "RootTerm 1.0.0"
git push origin refs/tags/v1.0.0
gh run list --workflow publish.yml --branch v1.0.0
```

The workflow verifies the annotated tag, its version and its presence on
`main`, tests the VSIX, publishes that same file to Marketplace via OIDC,
then publishes the GitHub release with notes from the matching changelog
section and the VSIX attached.

If a job fails, fix the configuration and rerun the failed jobs from the
original workflow run:

```sh
gh run rerun RUN_ID --failed
gh run watch RUN_ID --exit-status
```

The Marketplace client skips an existing version and the GitHub job resumes
an existing draft. If the package itself needs a fix after Marketplace has accepted
it, prepare a new version under a new tag.
