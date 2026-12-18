# Appstractify public website

The static, public-facing project website for **Appstractify**, an independent open-source project created and maintained by **Marcy Steele**. The tagline is **Define. Compose. Deploy.** This website is an interim implementation; a future version is intended to use Appstractify itself.

This is the `website` branch, not the Angular/Ionic framework. No frontend framework, package installation, compilation, backend, tracking script or external font is needed to serve it.

## Worktrees and boundaries

```text
Appstractify/
├── Appstractify/          # framework reference checkout; main/dev
└── Appstractify-website/  # this website worktree; website branch
```

All website changes belong in this directory. The sibling framework can be read to verify contracts, documentation and examples; do not modify it or switch/merge/rebase framework branches as part of website work. Do not commit, push or deploy without explicit instruction.

## Preview locally

Run this from `Appstractify-website`:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. Stop the preview with Ctrl+C. The server is only a local preview tool; production is ordinary static hosting. Core content, section navigation and all component examples also remain readable with JavaScript disabled.

## Files

```text
index.html                         # semantic sections and copyable JSON
css/tokens.css                     # dark/light colors and shared design tokens
css/styles.css                     # typography, components and section layouts
css/responsive.css                 # width-based layout adaptations
js/theme.js                        # early theme preference and system detection
js/main.js                         # navigation, tabs, highlighting and clipboard
js/component-preview.js            # explicitly illustrative EN/FR interactions
favicon.svg                        # original bracket symbol
assets/images/social-card.svg      # editable source for the original share graphic
assets/images/social-card.png      # 1200 × 630 PNG for sharing metadata
examples/content/                  # a complete, schema-checked application example
scripts/check-site.mjs              # static integrity and optional contract checks
scripts/test-browser.mjs            # optional browser verification; not a runtime
.github/workflows/static.yml       # preserved static Pages workflow
.nojekyll                          # explicit static-file hosting
LICENSE                            # verified project MIT license
```

## GitHub Pages deployment

The existing public repository workflow was inspected at `.github/workflows/static.yml` on `main`. It listens for pushes to `website`, uploads the repository root (`path: '.'`) and deploys a static artifact through GitHub Actions. It was absent from the original website worktree.

This branch carries that workflow with the same action versions, Pages permissions, concurrency group and deployment environment. Checkout is explicitly pinned to `website`, including for manual dispatch, so framework contents cannot accidentally become the website artifact. There is no build or dependency-install step. A fresh checkout contains only the public website and its public examples/tooling, not the sibling framework or Studio. Ignored local browser artifacts are not committed.

No GitHub settings were changed and no deployment was performed. The repository's Pages settings must use **GitHub Actions**, consistent with the preserved workflow. The existing default-branch workflow makes manual dispatch available; choose the `website` branch when running it. A future authorized commit/push to `website` can trigger deployment. Do not point Pages at a framework output folder or introduce SPA history routing for this site.

All website assets are relative (`./css/…`, `./js/…`, `./examples/…`). Section navigation uses fragments. The browser checks serve the site under `/appstractify/` to test repository-subdirectory hosting rather than only a domain root.

The production Pages URL could not be verified: the unauthenticated Pages endpoint and candidate public project URL returned 404 at verification. **Canonical and `og:url` metadata are intentionally omitted.** Once an actual deployment URL is confirmed from the Pages environment, add the canonical link/`og:url` and turn the two social-image metadata values into absolute URLs under that verified address. The local image exists and relative asset resolution is tested. Do not guess a custom domain or publish an unverified canonical address.

## Updating content and appearance

Edit the logical sections in `index.html`; preserve their ids, heading hierarchy and descriptive link text. Each section uses a named id/heading so its content can later become an Appstractify section. Reusable patterns include feature lists, code windows, composed previews, documentation links and roadmap rows. Informational content is static HTML rather than tightly coupled to JavaScript.

Use `css/tokens.css` for palette, typography, radii and the reading-width limit. Both explicit light mode and the no-script system-light fallback must stay synchronized. Other CSS separates shared presentation from responsive layout changes. The system font stacks avoid font downloads. Motion is limited to short color changes and is disabled by the reduced-motion media preference.

The website's appearance preference is stored as `appstractify-appearance`. With no saved preference it follows the operating system; once selected it persists where browser storage is available. Blocked storage still permits switching during a visit.

The mobile navigation is a disclosure, not a modal. Opening focuses its first link; Escape closes it and returns focus to the toggle. Selecting a section closes the menu and focuses that section. Without JavaScript the full navigation remains available and the header does not cover the page.

## Examples and illustrative previews

The hero and component examples are **HTML illustrations, not Appstractify engine output**. They do not import Angular/Ionic or run a generic component renderer. EN/FR controls select the complete example's known language values; they do not reproduce the framework fallback engine. The code remains unchanged as the illustrative preview language changes.

The showcase covers the nine registered types: heading, paragraph, card, container, button, link, image, divider and section-menu. Its formatted-text tab is a paragraph variant. There are no table, generic list, accordion, form, document, audio/video or Studio components advertised as available.

To update/add an example:

1. Inspect the reference registry, model, schema and guide before describing support.
2. Edit the relevant `data-schema="component"` JSON code block and its static illustrative result together. The code's id is the copy target; retain native keyboard semantics.
3. If a component is added to the selector, add a tab with a unique `aria-controls` target and a corresponding `data-component-panel` section/heading. Tabs are progressively enhanced; all examples remain visible without JavaScript.
4. Keep the complete fixture in `examples/content/` consistent. Current navigation targets resolve through its `home` and `resources` sections. `image.src` paths are relative to that content directory, while HTML image sources are relative website paths.
5. Use shared strings or language maps. Do not reintroduce deprecated inline localization expressions or invent properties. Application slugs and internal routes stay language-independent.
6. Extend the checks deliberately when the number of examples or current registry changes. Validate all variants and retain an explicit illustration label.

Illustrative external destinations appear only inside JSON examples, never as misleading live website links. Navigation-button/card illustrations announce what the framework would do; the GitHub hyperlink illustration is a real verified destination. The copied application files contain only content, not an application runtime. Installing them into a separate framework checkout is optional authoring work and is not performed by this website.

## Release, license and external links

On 2026-12-18, the public GitHub API verified `v0.1.0` as the latest published release and the repository license as MIT. The framework package's internal version is `0.0.1`; the website release indicator follows the verified published release rather than inferring one from package metadata. Verify the Releases page/API again before editing the badge. Do not add download/star/customer numbers without evidence.

Repository links use `https://github.com/steelem0/appstractify`. Documentation links point to existing `main`-branch Markdown files, checked both against the reference checkout and the public repository tree. The GitHub profile is the verified repository owner's account, `https://github.com/steelem0`.

The creator biography comes from the supplied project brief. The requested `https://marcysteele.com` link is included at the owner's explicit direction. HTTPS hostname/certificate verification failed for both the bare and www portfolio domains in this environment; the HTTP candidate returned 404. Verify/fix that domain's certificate before publication. TLS verification was not bypassed. No employer affiliations, portraits, customers, testimonials, formal accessibility certification or support promises were invented.

## Validation

The website itself needs no npm dependencies. With Node available, run static syntax/integrity checks:

```sh
node --check js/theme.js
node --check js/main.js
node --check js/component-preview.js
node scripts/check-site.mjs
```

To additionally check the actual framework schemas, configured localization, registered components, documentation paths, asset references, license and documented commands, use the existing reference checkout read-only:

```sh
node scripts/check-site.mjs --framework ../Appstractify
```

This optional check reuses the reference checkout's already installed AJV and pure validation utilities. It does not install dependencies, bootstrap Angular, build the framework or modify framework files. Use the Node version required by that checkout (Node 24.22.1 was used here).

Optional browser checks reuse its already installed Playwright/Chromium:

```sh
node scripts/test-browser.mjs --framework ../Appstractify
```

If your browser cache is in a custom location, set `PLAYWRIGHT_BROWSERS_PATH` consistently. The supplied environment used `/private/tmp/appstractify-playwright`. `--only responsive` or another case-name substring runs a focused browser check. This script starts and closes a temporary loopback-only static server, tests `/appstractify/` paths, exports the social PNG from its original SVG, and saves ignored screenshots in `test-results/`. It does not deploy anything.

The checks cover JSON/schema contracts, fixture/snippet consistency, links/ids/assets, navigation focus, tabs and arrow keys, language content/attributes, copy and selection fallback, appearance/persistence/system changes, blocked storage, no-script content, responsive reflow, light/dark text and control-token contrast, and console/network failures. Review the generated dark/light/mobile screenshots as well.

Before publication, review both themes with a keyboard, at enlarged text/zoom, under reduced motion and with target screen readers/browsers. Recheck text/control contrast when tokens change. Automated checks do not establish WCAG conformance, and this work does not claim a formal assistive-technology audit or native-device verification.

## Future migration

Markdown remains the authoritative framework documentation. This website curates links instead of duplicating it. A future Appstractify version should map these logical sections and reusable content patterns to JSON without rebuilding the information architecture. Studio is planned as a separate development application; neither Studio nor a development server belongs in production bundles.
