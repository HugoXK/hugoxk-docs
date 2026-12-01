# hugoxk-docs

Bilingual documentation for the hugoxk.online lab projects. One template, four
palettes; only the product palette and the content change.

| Project | Published at | Deploy repository | Product source |
| --- | --- | --- | --- |
| Janus | https://docs.janus.hugoxk.online/ | [janus-docs](https://github.com/HugoXK/janus-docs) | [janus](https://github.com/HugoXK/janus) |
| Latent | https://docs.latent.hugoxk.online/ | [latent-docs](https://github.com/HugoXK/latent-docs) | [latent](https://github.com/HugoXK/latent) |
| Lares | https://docs.lares.hugoxk.online/ | [lares-docs](https://github.com/HugoXK/lares-docs) | [lares](https://github.com/HugoXK/lares) |
| Daythread | https://docs.daythread.hugoxk.online/ | [daythread-docs](https://github.com/HugoXK/daythread-docs) | [daythread](https://github.com/HugoXK/daythread) |

This repository is the single source of truth. Each `*-docs` repository is a
thin GitHub Pages deployment: its workflow clones this repository, builds one
product, and publishes it at that product's own custom domain.

## Why GitHub Pages instead of the Cloudflare tunnel

`docs.fledge.hugoxk.online` is the existing reference: it is a GitHub Pages
site with a **DNS-only** CNAME to `hugoxk.github.io`. GitHub terminates TLS for
the custom domain, so a two-label name such as `docs.janus.hugoxk.online` gets
a valid certificate without Cloudflare Total TLS.

The earlier `docs-<product>.hugoxk.online` sites were a temporary workaround:
they were proxied through the `labs` Cloudflare tunnel, and the zone's
`*.hugoxk.online` certificate only covers one label, so the dotted form could
not complete a TLS handshake while it was proxied.

The dotted names now use the same pattern as Fledge:

```text
docs.janus.hugoxk.online      CNAME  hugoxk.github.io   Proxy: DNS only
docs.latent.hugoxk.online     CNAME  hugoxk.github.io   Proxy: DNS only
docs.lares.hugoxk.online      CNAME  hugoxk.github.io   Proxy: DNS only
docs.daythread.hugoxk.online  CNAME  hugoxk.github.io   Proxy: DNS only
```

Do not proxy these names. A proxied record would again require a Cloudflare
edge certificate that the two-label name does not have.

## Build

```sh
npm install
npm run build                              # writes all four to site/<product>/
node scripts/build.mjs --product janus     # writes site/janus/
```

`site/<product>/` is a complete static site: `/`, `/docs/<slug>/`, `/zh/`,
`/zh/docs/<slug>/` and `/assets/`.

Set `DOCS_HOST='docs.{product}.hugoxk.online'` for the canonical GitHub Pages
URLs. The default is already the dotted form; use
`DOCS_HOST='docs-{product}.hugoxk.online'` only when rebuilding the temporary
tunnel fallback.

`DOCS_REPO` overrides the "edit this page" link. The default is this
repository; the deployment repositories leave it at the default so every edit
link points back to the shared source.

## Layout

```text
assets/docs.css        shared shell + per-product palettes
assets/docs.js         theme toggle
content/<product>/en/  English pages
content/<product>/zh/  Chinese pages
scripts/build.mjs      generator (marked, no framework)
deploy/docs-web.py     temporary local/static fallback server on 127.0.0.1:8820
```

Each page is a Markdown file named after its slug; the first `# heading` is the
page title. Links of the form `[text](architecture.md)` are rewritten to the
published route.

## Deploy

Each product repository runs:

```yaml
git clone --depth 1 https://github.com/HugoXK/hugoxk-docs.git src
cd src && npm ci
DOCS_HOST='docs.<product>.hugoxk.online' node scripts/build.mjs --product <product>
```

then uploads `src/site/<product>` as the GitHub Pages artifact. The workflows
run on push, on manual dispatch, on `repository_dispatch: docs-update`, and
every six hours.

### DNS

Create or update the four records in the Cloudflare dashboard:

| Type | Name | Target | Proxy status |
| --- | --- | --- | --- |
| CNAME | `docs.janus` | `hugoxk.github.io` | DNS only |
| CNAME | `docs.latent` | `hugoxk.github.io` | DNS only |
| CNAME | `docs.lares` | `hugoxk.github.io` | DNS only |
| CNAME | `docs.daythread` | `hugoxk.github.io` | DNS only |

Remove any conflicting A/AAAA/CNAME record for the same names. After DNS
resolves to GitHub, enable **Enforce HTTPS** in each repository's Pages
settings; GitHub issues the certificate automatically.

> **Important:** if you change DNS *after* the custom domain was added, GitHub
> keeps retrying the certificate against the old DNS answer and can stay stuck
> for days. Remove the custom domain from the Pages settings and add it again;
> the `https_certificate` state goes back to `new` and Let's Encrypt issuance
> starts immediately. This is exactly what unblocked this migration.

`scripts/cloudflare-dns.py` performs the same change through the Cloudflare
API. It is a dry run unless `--apply` is passed:

```sh
CF_API_TOKEN=... python3 scripts/cloudflare-dns.py
CF_API_TOKEN=... python3 scripts/cloudflare-dns.py --apply
```

The token needs **Zone → DNS → Edit** for `hugoxk.online`.

### Temporary fallback

The old `docs-<product>.hugoxk.online` sites can stay online during the DNS
cutover. They are served by `deploy/docs-web.py` on `127.0.0.1:8820` through
the `labs` tunnel:

```sh
bash /home/xuke/work/labs-ctl.sh docs restart
```

Retire them once the dotted names are verified.
