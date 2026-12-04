# Deployment

After installing Quarto and Node, run `npm ci`, `npm test`, `quarto render`, and `npm run check:site`. Serve the contents of `_site/` with any static host. No backend, environment secrets, or paid API is needed. Do not serve repository sources in place of the generated output.

## GitHub Pages

In the repository's Settings → Pages, select **GitHub Actions** as the build source. Ensure Actions are enabled and the `github-pages` environment permits deployment from `main`. Push the source using your normal review process. Pull requests run tests and build without publishing.

Every push to `main` automatically runs **Build and publish**. The workflow installs Quarto and Node, runs tests, builds HTML, checks the generated site, uploads the Pages artifact, then deploys it with scoped Pages permissions. Failed checks prevent publication. Commits on other branches do not publish; merging a pull request into `main` triggers publication.

For manual publication, run **Build and publish** from Actions on `main` and explicitly enable **Publish the built site to GitHub Pages**. The repository owner may need to approve the environment or adjust repository permissions.

For project Pages, optionally set these values in `_quarto.yml` before building:

```yaml
website:
  site-url: https://iurii-storozhenko.github.io/iuriimath-interactive/
  site-path: /iuriimath-interactive/
```

Merge these into the existing `website` block. Do not add a duplicate block. Navigation and lesson assets are relative and do not depend on this URL; these values establish the canonical deployment location and root-aware navigation.

## Main domain subdirectory

To publish at `https://iuriimath.com/interactive/`, set `site-url` to that complete URL and `site-path` to `/interactive/`. Build and place `_site/` contents at the host's `/interactive/` mount. The main site's owner must configure the mount or reverse proxy separately. This project does not alter the existing main website or assume its host.

## Subdomain

For `https://interactive.iuriimath.com`, set `site-url` to that origin and `site-path` to `/`. Configure the host's custom domain, DNS, and HTTPS according to its documentation. GitHub Pages custom domains can be configured in repository Pages settings after deployment. Do not create a CNAME until a host is selected.

## Verify after moving

Visit the homepage, catalog, and deeply nested lesson through HTTP. Check navigation back to Home, CSS and module requests, a matrix preset, MathJax rendering, and dark mode. Test a narrow phone viewport. The generated files must remain in their relative directory structure. A file:// preview is insufficient for JavaScript modules.
