# Application properties

The application configuration is `src/assets/content/app.json`. Unknown properties, including a `$schema` field or `theme`, are rejected. See the [configuration guide](../application/application-configuration.md) for complete examples.

## Property reference

| Property | Type | Required | Default | Accepted values | Description |
| --- | --- | --- | --- | --- | --- |
| `ui` | object of localized control strings | No | Built-in English/French controls | Documented control keys | Optional framework label/status/announcement translations. See [UI keys](localization-properties.md). |
| `name` | localized text | Yes | None | Non-empty string | In-application name and document-title suffix, not the native package name. |
| `version` | string | Yes | None | Non-empty string | Application-content version metadata; no semantic-version format is enforced and it does not set package.json/native build versions. |
| `languages` | array of strings | Yes | None | Unique non-empty list of valid language tags | Choices shown in the language control, in configured order. |
| `defaultLanguage` | string | Yes | None | Configured language tag, present in languages | Used when no supported stored preference is available. |
| `sections` | array of slug strings | Yes | None | At least one valid root slug | Ordered root sections; the first supplies the root redirect. Duplicate references are errors in loading. |
| `logo` | localized asset | No | Generic application glyph | Validated local images/ path | Decorative logo beside the application name in the drawer. |

## Additional constraints

Slugs are lowercase letters/digits separated by single hyphens. Language arrays cannot contain duplicates. A persisted supported language takes precedence over defaultLanguage. JSON configuration cannot set a native app id/name, authentication, remote source, theme file or arbitrary Angular options. [Implementation status](implementation-status.md) distinguishes these boundaries.
