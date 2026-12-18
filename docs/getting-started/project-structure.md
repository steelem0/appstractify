# Project structure

Run commands in the directory containing `package.json`. Content lives under this tree:

```text
src/assets/content/
├── app.json
├── sections/
│   ├── home.json
│   ├── collection.json
│   └── collection/
│       └── garden.json
├── images/
└── schemas/
```

| Location | Responsibility | Ordinary author changes? |
| --- | --- | --- |
| `app.json` | Application name, version, language choices, optional logo and ordered roots | Yes |
| `sections/*.json` and child directories | Page metadata, components and child references | Yes |
| `images/` | Project-controlled local image assets | Yes |
| `schemas/` | Trusted framework contracts imported by the program | Retain; contributors maintain these |
| `src/app/` | Models, services, registered views and shell | No |
| `src/theme/variables.scss`, `src/global.scss` | Default theme tokens and presentation rules | Developer customization, not JSON authoring |
| `capacitor.config.ts` | Native packaging identity and web output directory | Native developer setup |
| `docs/examples/` | Complete tutorial content sets | Read/copy into your content directory |
| `www/` | Generated production output | Do not edit; rebuild |
| `node_modules/` | Installed dependencies | Do not edit |

The framework resolves references, not arbitrary files discovered on disk. `collection.sections = ["garden"]` and the corresponding child file are both needed. See [nested sections](../application/nested-sections.md).

Appstractify's repository includes no author-facing scaffolding command, remote CMS or Studio yet. Creating files in the editor is the supported workflow. The [contributor architecture](../contributors/architecture.md) explains framework folders separately.
