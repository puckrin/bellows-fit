# bellows.fit

Holding page for [Bellows](https://bellows.fit), an interval timer for iPhone. One static `index.html`, no build step.

## Hosting (GitHub Pages)

1. Repo **Settings → Pages → Build and deployment**: Source `Deploy from a branch`, branch `main`, folder `/ (root)`.
2. DNS at the registrar for `bellows.fit`:
   - `A` records on the apex: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` for `www` → `puckrin.github.io`
3. Once the certificate is issued, tick **Enforce HTTPS** in the Pages settings.

`CNAME` holds the custom domain and `.nojekyll` skips Jekyll processing. Keep both.
