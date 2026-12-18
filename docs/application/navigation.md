# Navigation

Appstractify generates routes and navigation from the loaded section hierarchy. You do not edit Angular routes to add a page.

## Drawer and generated menus

The drawer preserves root and child ordering. Branch headers expand/collapse with Ionic's accordion behavior; inside each branch, the first destination opens its overview, followed by its child destinations. Current sections are highlighted and active ancestors expand automatically. Language switching preserves expansion choices and the current route.

Use a [section-menu](../components/section-menu.md) to present the same metadata inside a page:

```json component
{
  "type": "section-menu",
  "source": "root",
  "layout": "cards"
}
```

```json component
{
  "type": "section-menu",
  "source": "children",
  "layout": "grid"
}
```

A root menu excludes its own section. A child menu uses immediate children of its owning section, even when the menu is nested in cards or its page is retained in Ionic's stack. Cards/grid can display decorative metadata images; list layout uses Ionic rows.

## Internal actions

Use an absolute canonical path that actually exists:

```json component
{
  "type": "button",
  "text": "Read visit information",
  "action": {
    "type": "navigate",
    "target": "/visit"
  }
}
```

```json component
{
  "type": "link",
  "text": "Read the garden room guide",
  "action": {
    "type": "navigate",
    "target": "/collection/garden"
  }
}
```

The same route serves English and French. Query strings, fragments and relative targets are not supported in the current navigate action. `id` on a component does not create an anchor destination.

## Back and direct links

The shared toolbar first pops the retained Ionic outlet stack when it can go back. On a direct link without that stack history, it falls back to a parent section or the configured first section. The first section itself does not show the toolbar Back control. Browser back/forward and refresh still use the canonical URLs.

The native hardware-back adapter uses browser history and does not claim device verification or complete Ionic-overlay priority integration. Treat native hardware/gesture testing as part of packaging; it is distinct from the tested toolbar behavior.

A web host must rewrite application paths to `index.html` while serving real assets normally. See [web deployment](../deployment/web.md). Native universal/app links are not configured by these JSON files.

## Troubleshooting

A button with an unknown target is disabled; an invalid hyperlink becomes readable unavailable text. Missing section files have their own unavailable routes rather than arbitrary filesystem access. Read the source/property shown in diagnostics and use [common navigation corrections](../validation/troubleshooting.md#navigation-and-sections).

Language-specific external destinations do not change canonical internal routes or the section hierarchy. Section-menu images follow their localized section image map, while labels/descriptions resolve independently. See [localized assets and URLs](../localization/localized-assets-and-urls.md).
