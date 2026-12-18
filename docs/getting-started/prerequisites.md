# Prerequisites

For a browser application, you need a text editor, a modern browser and a Node.js version accepted by this repository. No Angular knowledge is needed for content authoring.

## Node and npm

The package accepts Node `^24.15.0` or `>=26.0.0`. Node 24.22.1 was used for the documented checks. Node 22.18, which may be the default on an existing machine, cannot run the installed Angular CLI. Use an appropriate Node installation or version manager, then check:

```sh
node --version
npm --version
```

The repository supplies npm scripts and a lockfile. Use npm for these instructions. Do not change dependency versions to solve a content error.

## Editor and browser

An editor such as Visual Studio Code makes JSON easier to read and can report syntax mistakes. [Editor schema associations](../validation/schema-validation.md#editor-validation) add configuration and section checks. The application itself remains the authority for registry-based component validation.

Use the browser developer console when the application shows diagnostics. Chromium browser automation is part of the existing test infrastructure; it does not replace testing in your audience's browsers or with assistive technology.

## Native applications are a separate setup

A web preview does not require Android Studio or Xcode. Android preparation needs Android Studio and an SDK; iOS preparation needs macOS and Xcode. Native platform packages/projects and signing are not already configured here. Read the [Android](../deployment/android.md) or [iOS](../deployment/ios.md) guide only when preparing that distribution path.
