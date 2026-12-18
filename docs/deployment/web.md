# Build and deploy a web application

This is the verified build path in the current repository. It produces static web assets, not an app-store binary or an automatically installed offline PWA.

## Validate and build

Run from the package directory with a supported Node version:

```sh
npm ci
npm run docs:check
npm run build
```

The production Angular configuration writes the browser bundle directly into `www/`, including `index.html`, hashed JavaScript/CSS and copied assets. Do not edit generated files; change source content and build again. The build can succeed even when runtime JSON is wrong, so run content checks and a browser preview as well.

## Hosting contract

Upload the contents of `www/` to a static host. The current HTML base href is `/`, so these instructions assume the application is served at a site's root. Subdirectory hosting requires a developer to configure/test the base path and host rules.

Configure a fallback for application routes: `/collection/garden` must serve index.html on direct navigation and refresh. Serve actual `/assets/...` files normally and return a real missing-file response for absent assets. Do not rewrite a missing JSON/image request to an HTML page. The [section conventions](../application/nested-sections.md) explain generated paths.

Use the host's own deployment instructions for uploading, HTTPS, caching and fallback settings. This task does not configure an account or publish to a host. No service worker/offline manifest workflow is configured here. Static assets are public; the framework supplies no authentication or private-content service.

## Preview and release checks

Open the hosted root, a nested direct route, and a refreshed nested route. Switch languages, follow internal/external destinations, inspect images, open/close menus and the image viewer, check diagnostics, and complete the [accessibility checklist](../accessibility/accessibility-checklist.md). Verify real audience browsers, not just Chromium emulation.

The web favicon is `src/assets/icon/favicon.png` referenced by index.html. It is separate from app.logo and native launcher icons. Ask a framework/deployment maintainer to update packaging-level branding where necessary.

## Build versus publication

A build creates files; upload/host configuration makes them available; accessibility/content review determines readiness. Native binaries, signing, developer accounts and store submission are separate procedures in the [Android](android.md) and [iOS](ios.md) preparation guides.
