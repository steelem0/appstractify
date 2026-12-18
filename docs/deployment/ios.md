# Prepare iOS packaging

**Status:** a documented setup recipe, not an executed or verified native build. No iOS platform package/project, signing configuration or store publication has been created by this documentation task.

## Prerequisites and identity

Use a Mac, the repository's supported Node version, and Xcode/command line tools compatible with Capacitor 9. Check [Capacitor's current environment requirements](https://capacitorjs.com/docs/getting-started/environment-setup) for exact versions and dependency-manager guidance.

A native maintainer must configure a unique application identifier and display name before creating the project. capacitor.config.ts currently contains the starter id `io.ionic.starter`, native name `Appstractify` and webDir `www`. JSON application name/version do not update those settings or the iOS release version. Content authors can continue writing JSON while a maintainer handles packaging identity.

## One-time platform preparation

These commands use the installed CLI's standard interface; installation/project creation has **not** been run here:

```sh
npm install @capacitor/ios@9
npx cap add ios
```

Do not add the same platform again if its project already exists. Build and synchronize before opening the native project:

```sh
npm run docs:check
npm run build
npx cap sync ios
npx cap open ios
```

Sync consumes the existing www bundle and updates native dependencies; it does not compile edited JSON/source into that bundle. Continue in Xcode for simulator/device configuration and building, following the [Capacitor workflow](https://capacitorjs.com/docs/basics/workflow).

## Icons, splash and distribution

Configure app icons and launch/splash resources in the generated native project. The JSON logo and web favicon are independent. The optional [Capacitor asset tool](https://capacitorjs.com/docs/guides/splash-screens-and-icons) is a separate development dependency; it is not installed or executed here.

Configure the appropriate signing team, provisioning and release version in Xcode. Device installation, archiving and store distribution have their own signing/account requirements. Creating an archive is not publishing an application. Do not store signing credentials in JSON or public assets.

## Device verification

Test VoiceOver, touch exploration, page/history navigation, drawer and image-dialog focus, safe areas, orientation and enlarged text on actual iOS devices. The existing viewer is a web dialog, not a tested native zoom viewer. Universal links, native browser presentation and platform-specific accessibility require separate implementation/configuration and verification.
