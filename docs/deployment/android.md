# Prepare Android packaging

**Status:** a documented setup recipe, not an executed or verified native build. This repository currently has Capacitor core/CLI and app utility dependencies, but no installed Android platform package/project, signing setup or store publication workflow.

## Prerequisites and identity

Use the repository's supported Node version. Install Android Studio and the SDK/toolchain required by Capacitor 9; check the [current Capacitor environment requirements](https://capacitorjs.com/docs/getting-started/environment-setup) rather than assuming an older installation is compatible.

A native maintainer must set a unique application identifier and native display name in capacitor.config.ts before adding the project. Its current values are `appId: 'io.ionic.starter'`, `appName: 'Appstractify'`, `webDir: 'www'`. JSON name/version control content metadata, not native identity or release numbers. This is a packaging task, separate from authoring pages.

## One-time platform preparation

The following standard CLI commands are available in the installed Capacitor CLI. Installing/adding the native platform has **not** been performed here:

```sh
npm install @capacitor/android@9
npx cap add android
```

Run add only when the platform project does not exist. Then validate/build the web content and synchronize it:

```sh
npm run docs:check
npm run build
npx cap sync android
npx cap open android
```

Sync copies the already built web bundle and updates native dependencies; it does not replace the web build. Open the project in Android Studio to resolve toolchain requirements, choose an emulator/device, test and build. This follows the [Capacitor workflow](https://capacitorjs.com/docs/basics/workflow).

## Icons, splash and release

The JSON logo is only an in-app image. Configure launcher/adaptive icons and splash resources in the generated Android project. Capacitor documents an optional [asset-generation tool](https://capacitorjs.com/docs/guides/splash-screens-and-icons), but that development tool is not installed in this repository and has not been run. Do not assume it is bundled into the application or that JSON image paths configure native assets.

Use Android Studio's release workflow for versioning, signing and the required APK/AAB artifact. Signing credentials and a publisher account are your deployment team's responsibility. Building an artifact does not submit it to a store; store listing/review/publishing are additional steps. No credentials should be placed in content JSON.

## Device verification

Test hardware Back, Ionic drawer dismissal/swipes, page history, links, image dialog, text resizing, TalkBack, safe areas and orientation on actual devices. The default image viewer/opener remain web implementations; no native image viewer or native in-app browser is claimed. Native universal/app links require separate configuration and tests.
