# Introduction

An Appstractify application consists of an application configuration, section files and local images. A section is a page. Each page contains an ordered collection of components, such as a heading, paragraph, image or card.

You can create an educational reader, field guide, museum guide, travel reference, public employee handbook or reference manual with those parts. For example, a museum's collection page can contain a welcome paragraph and a menu of rooms; each room can be a nested section. An employee handbook can link general policies and public resources. The framework does not provide authentication or protected records, so access control must be addressed separately before using restricted material.

## Framework and content

The **framework** is the Angular/Ionic program under `src/app/`. The **application content** is the JSON and images under `src/assets/content/`. Changing the name, page order, words, images or supported presentation options does not require changing Angular, TypeScript, HTML or CSS.

The framework reads `app.json`, loads the referenced sections, validates them, builds navigation, and renders each component. The same section metadata supplies both the drawer and generated navigation cards. You do not maintain a second list of destination cards.

## What is available

Use headings, paragraphs with formatted sentences and fragments, cards, containers, buttons, links, images, dividers and section menus. Actions can navigate to an internal section or open an HTTP(S) destination. Text and assets can use shared values or language objects, including English, French and additional configured languages.

Forms, quizzes, tables, generic list components, audio/video players, native image viewers, remote content and a visual editor are planned rather than available. A `section-menu` list is a navigation presentation, not a general-purpose list component. The [roadmap](../roadmap.md) keeps those distinctions visible.

Start with [prerequisites](prerequisites.md), then [installation](installation.md). If JSON is new to you, continue through [understanding JSON](../fundamentals/understanding-json.md) while building your first page.
