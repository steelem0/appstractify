# Your first app

You will create a working application by changing two JSON files. You need a running development setup from [installation](installation.md).

## Create the configuration

Open `src/assets/content/app.json`. Replace its application definition with this minimal configuration:

```json app
{
  "name": "My first application",
  "version": "1.0.0",
  "languages": [
    "en"
  ],
  "defaultLanguage": "en",
  "sections": [
    "home"
  ]
}
```

The array `sections` says which top-level pages belong in the application, in order. The first page is the destination for the application root `/`. Here `home` means `sections/home.json`; it is not a pathname and has no `.json` extension.

## Create the page

Open or create `src/assets/content/sections/home.json`:

```json section
{
  "title": "Welcome",
  "components": [
    {
      "type": "heading",
      "level": 1,
      "text": "Welcome"
    },
    {
      "type": "paragraph",
      "text": "This is my first application."
    }
  ]
}
```

`components` is an ordered array. The heading comes before the paragraph. The section title supplies navigation/header labels; the heading's text is the visible page heading. They can differ deliberately.

Retain `src/assets/content/schemas/`. Other demonstration files can remain while learning: files that are not referenced do not become routes. They are still copied as public assets when building, so remove unused application material before publishing.

## Preview and check

Save both files and reload `http://localhost:4200`. Expect a Welcome page and a one-item drawer. English is the only configured language in this example.

```sh
npm run docs:check
npm run build
```

Look for content diagnostics in the browser. A filename typo, trailing comma or missing required property has a different remedy; the [troubleshooting guide](../validation/troubleshooting.md) explains each.

The same files are available in [the first-page example](../examples/first-page/app.json). Continue with the full [first-page tutorial](../tutorials/your-first-page.md), [JSON fundamentals](../fundamentals/understanding-json.md), or [adding pages](../tutorials/your-first-application.md).
