# Installation and the demonstration app

## Open the correct directory

Obtain a copy of this repository, then open the directory containing `package.json`, `angular.json` and `src/`. In the supplied workspace this is the inner `Appstractify/` directory, inside the outer workspace directory. Run all commands below there.

```sh
node --version
npm ci
npm start
```

Use a supported Node version from [prerequisites](prerequisites.md). `npm ci` installs the locked dependencies; `npm start` runs Angular's development server. Open `http://localhost:4200`. If Angular reports a different address, use the address printed in the terminal.

The default astronomy demonstration should open at `/home`, show a welcome message and generated navigation cards, and offer English/French controls. Open the hamburger menu on a phone-width window, or see the persistent navigation on a wide window. Try `/solar-system/mars/exploration` directly and refresh it.

Stop the server with Ctrl+C in its terminal. To choose a different development port:

```sh
npm start -- --port 4300
```

The standard browser tests are configured for port 4200; changing this preview port does not change their configuration.

## Make your own content

Keep a backup or separate working copy before replacing content. Follow [your first app](your-first-app.md). Edit application JSON and images, not `src/app/`, dependencies, or the trusted `schemas/` directory.

After editing a JSON file, save it and reload the browser. Content is fetched on application initialization; do not rely on editing an asset to update an already loaded application. Restarting `npm start` is usually unnecessary for JSON changes, but a browser reload is necessary to load the new files reliably.

## Verify

```sh
npm run docs:check
npm run build
```

The first command validates the published examples and the currently referenced application content. The second creates the production web bundle in `www/`. A successful build alone does not validate application JSON fetched at runtime. Also open the app, review diagnostics, follow links and complete the [accessibility checklist](../accessibility/accessibility-checklist.md).

If setup fails, use [troubleshooting](../validation/troubleshooting.md). Native packaging and publication have additional requirements; see [deployment](../deployment/web.md).
