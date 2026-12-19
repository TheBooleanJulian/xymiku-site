# CI deploy workflow (staged)

`deploy.yml` in this folder is a GitHub Actions workflow that builds the
static export and deploys it to Cloudflare Workers on every push to
`master`. It lives here instead of `.github/workflows/` because the Muse
GitHub App lacks the workflows permission (403 on push).

To activate (one step, repo owner): move it into place —

    git mv ci/deploy.yml .github/workflows/deploy.yml

then add the repo secret/vars listed at the top of the file. Until then,
deploys stay manual (`npx wrangler deploy`), and the scheduled
empty-commit Instagram refresh redeploys nothing because Workers Builds
is not connected on the xymiku39 account.

Alternative: connect Workers Builds in the Cloudflare dashboard instead
(xymiku39 account → Workers & Pages → xymiku-site → Settings → Builds)
and delete this folder.
