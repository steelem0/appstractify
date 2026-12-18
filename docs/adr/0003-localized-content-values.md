# ADR 0003: Structured localized content values

Status: accepted. Supersedes ADR 0001's inline localization grammar and English/French-only language contract. Keeps the existing configuration loader, registry, signals, pure display pipe and platform interfaces.

## Decision

Use LocalizedValue<T> with a scalar or read-only language map. Current text, image assets and external URLs specialize it to string. Plain strings remain literal. Content JSON contains no pipes, expressions or executable interpolation. The supplied app and examples are migrated; legacy expression strings are no longer evaluated and receive a migration warning.

One pure resolver in `core/utilities/localized-value.ts`, exposed through LocalizationService, chooses selected language, configured default, then first available configured translation. It returns the actual resolved language as well as the value. LocalizePipe delegates to that service; the language directive marks fallback names/text. Additional configured language tags are supported. Optional app.ui provides the same map structure for framework controls, with built-in English/French safety fallbacks.

Internal targets stay scalar canonical routes. ExternalAction alone accepts LocalizedUrl. The discriminated schema validates all variants with the existing safe HTTP(S) utility, and activation resolves the selected destination again. Anchors retain native href/modified-click semantics and expose the resolved destination language.

## Asset consistency and validation

Image src/fullSrc select a complete language bundle together with informative alt. Optional caption/ariaLabel maps use only that variant, never an unrelated translation. Missing or incompatible variants produce diagnostics; a complete fallback bundle is used where available. Decorative alt stays empty, and decoration has no fullSrc/viewer interaction. Section images and logos independently resolve safe decorative assets.

The viewer platform interface receives resolved source, alternative and content language. The web viewer closes on a selected-language change rather than retaining a stale asset. Native replacement remains future work.

The shared localization schema validates map shape, language-tag syntax and every scalar variant. Configuration-aware inspection verifies configured keys/completeness and image compatibility. Runtime HEAD requests check every referenced image asset before initialization finishes, deduplicated by path; the docs command performs filesystem checks with the same content inspection. A failed/unsupported HEAD check is reported rather than called a verified asset. Network timeouts use the existing ten-second bound. Invalid/missing content remains visible through diagnostics, not silently completed translation.

## Consequences and future components

Existing inline-expression content must migrate to language objects. Defaults come from application configuration instead of a third inline string. Text is still safely interpolated and the registry retains component identity during language switching. Sentence/fragment order is shared; arbitrary language-specific arrays or grammar reordering are outside this contract.

Future PDF/document/download, audio/video, poster, caption-track and transcript components must reuse the language-map envelope and central policy. Each must define its own scalar path/URL/content validation, extend content inspection/asset checks for that media kind, and select related asset/description variants coherently. The current image-only asset rules must not be reused unmodified for PDFs or recordings. Add models, schemas, rendering/platform behavior, all-language validation, accessible fallbacks, examples, docs and tests together. No such media component or Studio is implemented here.

Studio can later derive a field/asset selector/URL input per configured language, completeness indicators and diagnostics from these schemas. It must produce the same JSON objects as manual authors and remain a development-only tool.
