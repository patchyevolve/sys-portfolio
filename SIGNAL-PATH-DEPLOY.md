# Signal Path release candidate

The existing Flask portfolio is left in place. The root `netlify.toml` now builds the
new static site from `signal-path/`: Node 24, command `npm run release`, output
`signal-path/dist` relative to the repository root. No runtime backend or secrets.

## Validate and ship

1. In Netlify, confirm the existing project's linked repository is
   `patchyevolve/sys-portfolio`, check its production branch, and note the currently
   published deployment for rollback. The repository's README identifies
   `https://sysportfolio.netlify.app/` as its public site; only the Netlify account
   can confirm the current linkage and production branch.
2. Review the candidate branch. If you want a Netlify browser preview before
   replacing the site, open a PR against the production branch and confirm Deploy
   Previews are enabled. Preview-mode output requests no indexing; this is not
   access control. Do not share the preview URL unless intended.
3. After approval, merge into the connected production branch. Netlify should
   build and publish automatically if auto publishing is enabled. Check the
   deployment log, open the exact production URL, and smoke-test the landing,
   Method, Forge case study and Back, one Lab control, and About links.
4. Roll back via Netlify's previous successful deployment if needed. Revert the
   release commit before the next production push to keep Git aligned.

## Checks

From `signal-path/` run:

```sh
npm ci
npm run release
python3 tests/revision_acceptance.py
python3 tests/lab_theme_check.py
node tests/scroll-engulf.mjs
PUBLIC_SIGNAL_RELEASE=1 npm run release
PUBLIC_SIGNAL_RELEASE=1 python3 tests/revision_acceptance.py
```

Production includes page descriptions, canonical URLs, a sitemap and favicon.
Six old experiment preview URLs redirect to their equivalents. Legacy Projects
and Contact bookmarks still land in the right sections. Unused videos and
posters (including the unreviewed SprintBridge footage) are not shipped.

Candidate checks passed from a fresh Node 24 install: preview and production
builds, 14 generated pages, six Lab routes and their legacy redirects, static
links, all published project repository targets, and the scroll geometry test.
Chrome at a 390 px frame width showed the Method diagram at wipe completion
without horizontal overflow; the allocator took input and reported 40 bytes
allocated after malloc(32). Netlify's hosted build and production settings
have not been exercised.
