# The application shell

The shell is the shared frame around every page. Authors configure the name, logo, languages and sections through JSON; they do not create headers in each content file.

## What the framework supplies

- A persistent Ionic toolbar with current section title, or application name when no section is active.
- A hamburger toggle on smaller screens, plus context-sensitive Back when applicable.
- Controls for configured languages, labeled in each language.
- A slide-out navigation drawer with application name, optional decorative logo, icons, descriptions and collapsible branches.
- A persistent split-pane navigation area from 992 CSS pixels.
- A shared main landmark, skip link, focus indicators and scrollable page content.

Open the drawer with its button; close it with Close, Escape, backdrop dismissal, or selection of a destination. Ionic supplies standard swipe behavior. A dismissed drawer returns focus to its trigger; a completed page transition moves focus to main content. Language switching preserves focus/navigation. Verify physical touch and assistive-technology behavior on target devices.

## Author-controlled fields

The application's `name`, `logo`, `languages`, `defaultLanguage` and optional `ui` translations live in app.json. Section `title`, `description` and `icon` supply navigation. Place a section-menu in content for landing cards. An introductory heading and paragraph are ordinary components, not special shell configuration.

There are no JSON header/footer templates, sidebar breakpoints, shell routes, menu color fields or toolbar component types. Global theme customization is a contributor task; supported JSON presentation options are described under [styling](../styling/component-presentation.md).

![Desktop application shell with a persistent navigation panel and generated museum destinations](../assets/museum-desktop.png)

![Mobile museum guide with a shared header and generated section cards](../assets/museum-mobile.png)

These screenshots are captured from the running framework with the complete tutorial's JSON content. They illustrate a browser preview, not native-device certification.
