# Default theme and application-wide appearance

Appstractify supplies a neutral light Ionic theme with shared spacing, type, focus, card and navigation rules. Content authors get a usable appearance without writing CSS.

The theme remains light even when the operating system prefers dark appearance. There is no JSON dark-mode switch or theme picker. Do not add undocumented settings to app.json to request one.

## What JSON can change

Use button palette/fill/size/shape/icon options; choose section-menu cards, grid or list; add section icons/descriptions/artwork; and compose cards, containers, headings and images. Those are supported presentation choices, documented under [component presentation](component-presentation.md).

## What currently needs a developer

The repository's `src/theme/variables.scss` defines Ionic palette values and `--app-*` tokens. `src/global.scss` applies them. A developer can customize those existing sources, but ordinary authors do not need to do so and there is no implemented `theme.json` loader or Studio.

| Token family | Role |
| --- | --- |
| Ionic palette and text/background variables | Component colors and contrast pairs |
| --app-surface, --app-border, --app-muted, --app-focus | Shared surfaces, boundaries, supporting text and focus |
| --app-space-* | Shared spacing |
| --app-font-*, --app-line-height | Body/card/heading type and reading density |
| --app-radius, --app-card-radius, --app-card-shadow | Shape/elevation |
| --app-menu-width, --app-content-width, --app-reading-width, --app-page-padding | Layout dimensions |

This is preparation for future configurable theming, not a current content API. Custom global palettes should be reviewed for all control states, clear/outline buttons, focus, forced colors and image captions. See [implementation differences](../reference/implementation-status.md) and the [roadmap](../roadmap.md).
