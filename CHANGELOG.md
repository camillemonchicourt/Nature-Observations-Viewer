# CHANGELOG

## [UNRELEASED]

- [NOV] Add hover highlight functionality for map markers (with Gemini):
  - Hovering an observation card on desktop (`>= 1024px`) enlarges its map marker and brings it to the front, restoring the previous one.
  - Leaving the list clears the highlight, and re-rendering markers resets hover state.
  - Hover updates are batched with `requestAnimationFrame` to stay smooth.

### `nov.html` (with Gemini)
- Added an inline green SVG favicon (`#059669`) in `<head>`.
- Moved the validation status filter group into `#advanced-filters-panel` (hidden in GBIF mode).
- Updated validation filter labels and `I18N` translations across languages to **All**, **Confirmed ID**, and **To be confirmed**.
- Wikipedia Species Modal - Added a species Wikipedia modal for displaying species information (with Gemini).
  - **On-demand species sheet:** Clicking a species title on an observation card opens a modal with its short description, summary extract, image, and a link to the full Wikipedia article. Data is fetched only when clicked and cached in memory (`wikiCache`) to avoid repeat requests.
  - **Language fallback:** The viewer first queries the Wikipedia REST summary API in the active interface language using the scientific name (then the common name), and automatically falls back to English Wikipedia if no article is found.
  - **Capitalized short description:** The subtitle returned by `data.description` now automatically capitalizes its first letter for cleaner display.
  - **Fixed image credits (Wikimedia Commons):** Because most Wikipedia photos are hosted on Wikimedia Commons rather than the local Wikipedia edition, the file title is now parsed reliably from `originalimage.source` (or `thumbnail.source` when using `/thumb/` paths). Credit and license metadata (`Artist`, `LicenseShortName`) are fetched via the `imageinfo` API from `commons.wikimedia.org` first, falling back to `{lang}.wikipedia.org`, and rendered in a `<figcaption>` below the photo.

### `nov-poster.html` (with Gemini)
- Added an inline green SVG favicon (`#059669`) in `<head>`.
- Added `#observer-toggle` (`showObserver`, enabled by default) to show or hide observers on cards.
- Fix regex for file type validation - Replaced the double-escaped regex `/\\.(geojson|json)$/i` with `/\.(geojson|json)$/i` in `handleFile()` so `.geojson` and `.json` files are properly recognized by extension even when browsers report an empty MIME type.
- Global code cleaning (with Gemini): #22 & #23

## 0.7.0 (2026-12-30)

- NOV poster: new formats and small improvements (with Claude AI and ChatGPT).
- NOV: Add Species search, Date Range search & Collapsible advanced filters in (with Gemini).

### Added in NOV poster

- Added four new formats to the **Format** menu in `nov-poster.html`:
  - **Patchwork Wall**: Near edge-to-edge photo tiles, with larger tiles for the most frequently observed species. Includes optional photo dates and species names, with photo authors grouped at the bottom. Requires at least 3 columns.
  - **Naturalist Plate**: A vintage-inspired layout featuring a cream background, double-line border, framed and numbered photos, and italicized scientific names. Supports up to 4 columns.
  - **Seasonal Timeline**: Displays 12 equally sized horizontal bands, one per month, with up to 6 photos selected from the most frequently observed species, followed by a "+N" indicator. Includes a small observation-volume bar to highlight seasonal variations without distorting the overall layout.
  - **Map Poster**: Designed for approximately 30 species or fewer, with numbered photos linked to their corresponding locations on the map. Requires a map background to be available when printing.
  - Each new export format is implemented in its own clearly identified `<script>` block in `nov-poster.html`, allowing individual formats to be removed independently.
- Options to show or hide taxonomic group icons and localities.
- Hint explaining the card controls, and card moving added in calendar mode.

### Added in NOV

- **Species autocomplete filter** (`#species-input`, `#species-results`, `#clear-species-btn`) supporting both common and scientific names, clear actions, `Enter` to search, and `Escape` to close.
- **Date range filter** (`#date-from-input`, `#date-to-input`, `#clear-dates-btn`) with automatic `dateFrom <= dateTo` clamping and one-click reset (`#reset-advanced-btn`).
- **Collapsible Advanced Filters drawer** (`#advanced-filters-btn`, `#advanced-filters-panel`, `#advanced-badge`) grouping species and date-range filters, auto-expanding on load when any advanced filter is present in the URL.
- **URL state & sharing support** for `species`, `species_common`, `species_rank`, `taxon_id`, `gbif_taxon_key`, `d1` / `date_from`, and `d2` / `date_to` across initial load, history sync, and share URLs.
- **Localized UI strings** (`speciesPlaceholder`, `speciesClear`, `speciesSearching`, `speciesNoMatch`, `advancedFilters`, `dateFrom`, `dateTo`, `clearDates`, `resetAdvanced`) in `fr`, `en`, `es`, `de`, and `it`, plus `filters.species`, `filters.date_from`, and `filters.date_to` in GeoJSON export metadata.
- APIs & Data Handling for species search:
  - **Autocomplete lookups:** Queries the **iNaturalist Taxa API** (`GET [https://api.inaturalist.org/v1/taxa?q=...&per_page=8&locale=](https://api.inaturalist.org/v1/taxa?q=...&per_page=8&locale=)...`) with debouncing and request cancellation, mapping each match to `{ id, gbifKey, name, commonName, rank }`.
  - **iNaturalist observations mode:** Uses the selected taxon's numeric `taxon_id` when available (or falls back to free-text `q`) and appends `d1` / `d2` date filters on `v2/observations` (with automatic `v1/observations` fallback).
  - **GBIF occurrences mode:** Uses a cached `gbifKey` (`taxonKey`) when available—otherwise resolving the scientific name via the **GBIF Species Match API** (`GET [https://api.gbif.org/v1/species/match?name=...&verbose=false](https://api.gbif.org/v1/species/match?name=...&verbose=false)`) to attach `usageKey` as `taxonKey`, or falling back to `q`—and appends `eventDate=from,to` (defaulting missing bounds to `1700-01-01` or the current date) on `occurrence/search`.

### Changed in NOV poster

- Separate observation and species counts, independent of display options. Removed cards stay removed when grouping changes.
- PDF iNaturalist Image Optimization
  - Optimized iNaturalist photo loading for PDF exports: 500 px images are now used from 3 columns onwards, instead of 1024 px, reducing the number of pixels per image by approximately 75%.
  - Retained 1024 px images for 2-column layouts.
  - Added a **"High-resolution photos (larger PDF)"** option, disabled by default, to restore full-size images when needed (e.g. for A2 poster printing).
  - Note: GBIF photos hosted outside iNaturalist are unaffected. Actual PDF file size savings also depend on browser image compression.
- Improvements & Refinements to NOV poster (with ChatGPT):
  - Improved GeoJSON import validation and handling of invalid features and coordinates.
  - Added clearer error messages and feedback during file import.
  - Improved accessibility with screen-reader-friendly status messages.
  - Enhanced PDF export preparation by waiting for fonts and images to load before printing.
  - Added image loading checks and a timeout to prevent PDF exports from getting stuck.
  - Improved export button feedback while the document is being prepared.
  - Optimized image loading in the preview, especially for large observation datasets.
  - Added an option to display full photos without cropping, while keeping the existing crop mode as the default.
  - Improved multilingual support for the new photo display option.
  - Refined print layout settings while preserving consistent page margins.

## 0.6.2 (2026-12-30)

Global review and improvement of NOV poster by Claude AI, including its initial propositions (#10).

### Added to NOV poster

- "Group by species" option (on by default): observation count, latest dates, and photo choice among all observations of the species. With time-based grouping or calendar, a species appears once per period.
- Short photo credits (for example "© Jane Doe · CC BY-NC"), with a "Show photo credits" option (on by default).
- Option to hide "all rights reserved" photos (on by default).
- Identification status, with a "Show identification status" option (on by default) and a discreet legend: ✓ validated (`research`), ? to be confirmed (`needs_id`). A grouped species is validated if at least one of its observations is.
- Warning when the imported file contains only part of the search results.

### Changed to NOV poster

- Observer ("Observed by") and photo author ("Photo") are clearly labelled.
- Species, observer and author names on cards are no longer truncated.
- "Poster (1 page)" is now called "Poster (continuous sheet)".
- iNaturalist photos are loaded in "large" size instead of the original.
- The demo is no longer loaded at startup.

### Fixed to NOV poster

- Photo credits stay aligned with their photo, including after changing the photo shown.
- Photos from servers without CORS support can be displayed.
- Page breaks should no longer cut cards when printing.
- Card buttons are visible on touch screens.
- Moving a card now swaps it with its visible neighbour, including with grouping or hidden cards.

### Removed from NOV poster

- PNG export (unreliable). Use "PDF / Print".
- Invented photo address in the demo data.

### Known limitations on NOV poster

- No status mark means unknown or not covered (for example `casual`, and most GBIF records), not validated.
- Calendar tiles do not show dates.

## 0.6.1 (2026-12-30)

### Added in NOV and NOV poster

- **Multilingual Info / About modal (`nov.html`, `nov-poster.html`)**: Added an `(i)` header button and accessible modal dialog translated across `FR`, `EN`, `ES`, `DE`, and `IT`, covering both companion apps, their live URLs, complementarity, open-source license, GitHub repository link, and credits (Camille Monchicourt, Gemini AI, and Claude AI).
- **Updated documentation (`README.md`)**: Documented recent features missing from the previous README, including CSV (UTF-8 BOM) and RFC 7946 GeoJSON exports, `observer` query parameter handling (with `user` fallback), TTL caching, calendar mode, 5-language UI, 2-column grids, year/month groupings, no-photo observation strips, direct drag-and-drop onto the GeoJSON import button, sticky sidebar controls, and distinct taxonomic group badges.

### Changed in NOV

- **Taxonomic group filter icon (`nov.html`)**: Replaced the magnifying glass prefix in `#taxon-select` with a filter (funnel) SVG icon and removed the emoji from the default all-groups label.
- **Map area search icon (`nov.html`)**: Replaced the magnifying glass SVG on `#search-area-btn` with a folded-map SVG icon.

## 0.6.0 (2026-12-30)

Improve NOV poster (Poster & booklet studio) with calendar format, multilingual, small improvements and new groups (with Gemini).

## Added

- **Calendar layout (`calendar`)**: Added a square-page-per-month format (`aspect-ratio: 1 / 1`) grouping observations across all years with print-ready page breaks.
- **Adaptive photo wall**: Added `calendarGridShape()` to dynamically size the column/row grid based on each month's photo count so tiles stay large and balanced.
- **Compact no-photo complement**: Partitioned observations with `partitionByPhoto()` and rendered photo-less records as compact pill chips (`noPhotoComplementHtml()`) with taxon icon, title, optional date, and hide button (`×`).
- **Include/exclude no-photo toggle**: Added a sidebar checkbox (`#show-no-photo-toggle`, enabled by default) to include or exclude observations without photos across all layouts (**Poster**, **Booklet**, and **Calendar**), updating counts and header badges accordingly.
- **2-column layout option**: Added a `2 columns` choice in the **Columns** selector, with taller image heights in Poster mode (`h-56 sm:h-64`) to better fill the wider cards.
- **Temporal grouping modes**: Added **Year** grouping (sorted descending, with undated items placed last) and **Month (all years)** grouping (sorted chronologically from January to December).
- **Drag-and-drop on the import button**: Enabled dropping `.geojson` / `.json` files directly onto the **"Importer un GeoJSON"** button (with visual highlight feedback), in addition to the existing preview dropzone.

<img alt="Calendar format" src="https://github.com/user-attachments/assets/9b5c27ac-e55f-4923-a822-e877a99d5eb8" />

## Changed

- **Sticky options sidebar**: Made the left control panel stay fixed below the header while scrolling on desktop viewports (`lg:sticky lg:top-[61px] lg:self-start`) with internal vertical scrolling (`lg:max-h-[calc(100vh-61px)] lg:overflow-y-auto`).
- **Poster, Booklet & Calendar rendering**: Display illustrated cards in the main grid and move photo-less items into a bottom complement strip (kept `shrink-0` in Calendar mode so the square wall keeps its proportions).
- **Visibility filtering**: Updated `visibleItems()` to respect `state.showNoPhoto` so hiding photo-less records keeps summary counts, observation badges, and taxonomic group badges consistent.
- **Taxonomic group icon placement**: Removed the taxonomic group icon from overlaid photo badges and moved it inline directly before the species name on each observation card (with a hover tooltip displaying the group label).
- **Taxonomic group icons on section headers**: Added each group's icon before the title of every group block in **Taxonomic group** mode (for both Poster and Booklet views).
- **Explicit & fixed taxonomic group counter**: Updated the top-right header badge to always display the number of distinct taxonomic groups (`X groupe(s) taxonomique(s)`) present in the current selection, regardless of the active grouping mode (including **None (grid)**, **Date**, **Year**, and **Month**), in both Poster and Booklet views.
- **Larger group section headings**: Enlarged group block headings (`text-base sm:text-lg font-bold`) and added a subtle bottom border in Poster mode for clearer visual separation between sections.
- **Clean print/PDF borders**: Removed the dashed border, background tint, and padding around `#dropzone` in `@media print` so printed sheets and PDF exports no longer show dashed frames around the page.

### Multilingual (NOV poster)

- Added full 5-language support (`FR`, `EN`, `ES`, `DE`, `IT`) via a centralized `I18N` dictionary covering the entire UI, layout options, months, 11 taxonomic groups, tooltips, badges, and status/error messages.
- Added automatic browser language detection (`detectLang()`) using `navigator.languages` / `navigator.language`, with fallback to English (`en`).
- Added a header language selector (`#lang-select`) for live switching via `applyLanguage()` without reloading or losing imported data.
- Preserved custom user titles (`state.titleEdited`) so the default title updates on language switch only until manually edited.
- Localized alphabetical sorting (`localeCompare(..., state.lang)`), taxonomic grouping/counting (`getTaxonLabel()`), and the auto-filled observer prefix.

## 0.5.0 (2026-12-30)

Add NOV poster (Nature Poster & Booklet Studio) application by Gemini, based on NOV GeoJSON exports to generate a PDF or PNG poster or booklet of iNaturalist or GBIF observations.

<img src="https://raw.githubusercontent.com/camillemonchicourt/Nature-Observations-Viewer/refs/heads/gh-pages/docs/nov-poster.svg"/>

- Initial standalone release of NOV poster (`nov-poster.html`) aligned with the `nov.html` visual system.
- Added GeoJSON file import (picker + drag-and-drop) and a **Exemple jardin** sample dataset.
- Implemented **Poster** and **Booklet** modes, configurable column counts (3 to 6), grouping (none, taxon group, date), and sorting (manual, date, name).
- Added hover controls for multi-photo selection, manual reordering, and hiding/restoring observations.
- Added `@media print` PDF/print styling and experimental Canvas PNG export with CORS error messaging.

<img alt="image" src="https://github.com/user-attachments/assets/d66b0abc-4f64-4682-ac4b-b9ae8262aa1d" />

## 0.4.0 (2026-12-29)

Data export with Claude AI.

### Added

- **Export of observations to CSV and GeoJSON**, from the "Export" menu in the page header.
- Exported files includes basic taxonomy columns (`kingdom`, `taxonGroup`) to sort and classify observations.

### Changed

- Tooltips on the Share ("Copy shareable link") and Export buttons, translated into the five interface languages.
- On small screens, Share and Export are shown as icons only. Confirmation messages still appear briefly as text.

### Fixed

- Negative numbers (such as western longitudes) are no longer turned into text in CSV files.
- iNaturalist searches now request the fields needed by the export (accuracy, obscuration, place, license).
- If the iNaturalist v2 API rejects a request (HTTP 422), the application now tries v1 instead of showing no results.

### Tests

- `tests/nov.test.js` updated, with a test for the export. Run with `node --test tests/`.

### How the export works

**What is exported.** The observations currently loaded in the list, including those added with "Load more". It does not download all results of the search. The export runs in the browser and makes no additional API request.

**File name.** `observations-<source>[-<observer>][-<group>][-area]-<date>.csv` or `.geojson`.

**Formats.**
- CSV: UTF-8 with byte order mark, comma separator. Text that a spreadsheet could read as a formula is prefixed with an apostrophe.
- GeoJSON: one `Point` feature per observation (longitude, latitude), or a null geometry without coordinates. A `metadata` block records the source, language, search filters, number of observations exported, total number of results and export date.

**Columns.** The same for iNaturalist and GBIF, mostly based on Darwin Core. In GeoJSON, coordinates are in the geometry only.

| Column | Content |
|---|---|
| `source` | iNaturalist or GBIF |
| `occurrenceID` | Identifier of the observation |
| `datasetName` | Dataset of origin |
| `vernacularName` | Common name, when known |
| `scientificName` | Scientific name |
| `taxonRank` | Species, genus, etc. |
| `kingdom` | Animalia, Plantae, Fungi, Chromista, Protozoa |
| `taxonGroup` | Application group, in English (Birds, Mammals, etc.) |
| `eventDate` | Date of observation, with time when available |
| `decimalLatitude`, `decimalLongitude` | Coordinates |
| `coordinateUncertaintyInMeters` | Accuracy of the published point |
| `informationWithheld` | For example, obscured coordinates |
| `locality` | Place description |
| `recordedBy` | Observer |
| `identificationVerificationStatus` | Validation status, when provided |
| `license` | License of the observation |
| `references` | Link to the original record |
| `associatedMedia` | Photo URLs |
| `mediaCredits` | Photo authors or licenses |

### Known limitations

- In GBIF mode, `vernacularName` is empty when no common name was found. Only a limited number of new species names are looked up per loaded batch.
- `kingdom` and `taxonGroup` may be empty for unidentified organisms or organisms outside the application groups.
- An empty `license` does not mean the data can be freely reused.

## 0.3.2 (2026-12-29)

Review with minor fixes and improvements by Gemini.

### Fixed

- **Default observer only on bare launch (`urlState.readInitial`)**: Applied `DEFAULT_USER` (`camille44478`) only when the URL has no query parameters at all; pasted/shared URLs with parameters but no observer now stay without an observer, and `buildShareUrl` omits the observer parameter when the field is empty.
- **iNaturalist v2 -> v1 fallback & API version state**: Updated `state.apiVersion` only after a successful response and JSON parse, and avoided redundant fallback retries on `422` responses.
- **Leaflet popup DOM guards**: Added null guards before mutating `[data-photo-counter]` and `[data-photo-credit]` inside `popupopen`, and restored `img.style.display = ''` when cycling photos after a failed load.
- **Share URL error feedback**: Added localized failure feedback (`linkCopyFailed`) when both `navigator.clipboard.writeText` and the `execCommand('copy')` fallback fail.
- **URL filter symmetry**: Reset `state.filter` to `'all'` when `source` is `'gbif'` during initial URL parsing so query parameters stay consistent with the active source.

### Changed

- **Observer URL parameter (`observer` with `user` fallback)**: Renamed the URL query parameter from `user` to `observer` when syncing and sharing URLs, while keeping backward-compatible fallback parsing for existing `user` links.
- **GBIF vernacular & dataset TTL cache**: Replaced raw `Map` entries with TTL-expiring entries (`24h` for resolved values, `15m` for missing values or transient errors) so empty or failed lookups do not stay frozen for the entire session.
- **Card image fallback without inline `innerHTML`**: Replaced inline `onerror` HTML string reconstruction on observation cards with a capturing `error` delegate on `#obs-grid` and DOM-built fallback nodes.
- **SVG path cleanup**: Removed trailing zero decimals from the `world-view-btn` globe icon path.

## 0.3.1 (2026-12-29)

### Added

- Result count below the "Load more" button.
- Loading spinner on the "Load more" button.

### Changed

- "Share" button moved from the map to the page header.
- The "My location" popup is no longer shown on the map.
- The GPS position is shown with a dedicated pin instead of a blue dot.
- Larger text on observation cards and map popups.
- "My location" and "World view" buttons moved under the zoom controls, with a globe icon for World view.

### Fixed

- Geolocation now shows progress and errors on the map, and falls back to network positioning when a precise fix fails.
- Truncated place search results are now shown in full.

Done with Claude AI.

## 0.3.0 (2026-12-29)

Refactoring, optimisation and add tests with Claude AI.

### Refactoring

- A single `GROUPS` table drives the group menu, map legend, colours, icons and API keys.
- One request helper (`fetchJson`) for most API calls.
- One photo component shared by observation cards and map popups.
- GBIF vernacular names and dataset titles are resolved in a single `enrichGbif` step.
- Table of contents at the top of the script, documenting the common contract of both data sources.

### Optimisation

- GBIF name lookups run at most 6 at a time, and missing names are cached.
- "Load more" appends new cards instead of rebuilding the whole list.
- Map popups are built only when opened.

### Error handling

These changes are visible to users.
- Up to two automatic retries on HTTP 429, 502, 503 and 504 (iNaturalist and GBIF).
- Readable, translated error messages with technical detail, and a Retry button.

### Tests

- Added `tests/nov.test.js` (Node 18+, no dependency): retries, non-retried bad requests, GBIF date-ordered pagination, card photo rendering.
- Run with `node --test tests/`.

### Known limitations

- Tests use simulated API responses. Map, popups and lightbox are not covered.

## 0.2.0 (2026-12-29)

Fixes and global improvements with Claude AI.

### Added

- GBIF error responses are now included in the loading error message.
- Photo author or license shown on cards, popups and lightbox, when the API provides it.
- Arachnids, Molluscs and Plants groups.
- `DEFAULT_USER` and `GBIF_SORT_LIMIT` constants.

### Changed

- Taxonomic groups are now filtered by the iNaturalist and GBIF APIs only, with no client-side filtering. Current groups: Birds, Mammals, Reptiles & amphibians, Fish, Insects, Arachnids, Crustaceans, Molluscs, Plants, Fungi.
- GBIF results are listed from newest to oldest across pages. Above 1,500 results, they are fetched by year, then by month. (#1)
- Links using the former groups are redirected to the closest new group.
- Lighter thumbnails for iNaturalist-hosted images in GBIF results.
- Map markers are rendered on canvas.
- README updated.

### Removed

- "Spiders, worms & snails", Marine invertebrates, Trees, Flowers & plants and Algae groups.
- Name-based guessing of plant, mollusc and crustacean categories.

### Fixed

- GBIF Fish filter returning no results (the fallback keys pointed to reptiles). (#2)
- GBIF Reptiles & amphibians filter relying on the obsolete Reptilia class. (#2)
- Inconsistent totals between the first and following pages.
- A page being skipped after a failed "Load more" with iNaturalist.
- Results from a cancelled search being mixed into the next one.
- Map area filter ignored when the view crossed the antimeridian.
- Scroll to top / bottom buttons not working on smartphones.

### Security

- Subresource Integrity added for Leaflet.
- Tailwind CDN script pinned to version 3.4.17.

### Known limitations

- iNaturalist "Fish" does not include sharks and rays.
- GBIF "Crustaceans" covers Malacostraca only.
- In GBIF mode, ordering is approximate within very dense months, and some undated records may be missing above 1,500 results.
- GBIF vernacular names still require many requests.
- Not yet tested against the live APIs or on real devices by the author of these changes.

## 0.1.0 (2026-12-28)

First functional version, developed with Gemini.

- Single-page viewer for exploring nature observations from **iNaturalist** or **GBIF** in a list paired with an interactive map.
- Basic filtering by observer, validation status, and observation area.

<img alt="image" src="https://github.com/user-attachments/assets/ea8487e7-4090-4bd2-a042-16f941fcd422" />

### Details

- **Dual Data Source Switching**: Live switching between **iNaturalist** (`/v2/observations` with field projection and automatic fallback to `/v1/observations` on HTTP/network errors) and **GBIF** (`/v1/occurrence/search` with `hasCoordinate=true`) without reloading the page.
- **Observer & Area Filtering**:
  - Search by observer username (`user_login` on iNaturalist, `recordedBy` on GBIF), with a one-click clear button (`#clear-user-btn`) to browse globally.
  - Viewport-based geographic search (**Search this area**) using bounding boxes on iNaturalist and WKT `POLYGON` geometry on GBIF.
- **Taxonomic Grouping & Client-Side Classification**:
  - 12 curated taxonomic groups: *Birds* (`Aves`), *Mammals* (`Mammalia`), *Reptiles & amphibians* (`Herps`), *Fish* (`Actinopterygii`), *Insects* (`Insecta`), *Spiders, worms & snails* (`SmallLand`), *Crustaceans* (`Malacostraca`), *Marine invertebrates* (`MarineInverts`), *Trees* (`Trees`), *Flowers & plants* (`Flowers`), *Algae* (`Algae`), and *Fungi* (`Fungi`).
  - Client-side keyword/class refinement (`classifyPlant`, `isLandMollusk`, `inferInatTaxonGroup`, `mapGbifTaxonGroup`) and fallback `taxonKey` queries for GBIF `Actinopterygii` (`11418114`, `11493978`, `743`) when the primary `classKey=204` returns no results.
  - Automatic stabilization of displayed totals for client-side subgroups once pagination completes.
- **Validation Status Filtering (iNaturalist)**: Toggle between *All*, *Research grade*, and *Needs ID* (hidden in GBIF mode).
- **Synchronized Feed & Interactive Leaflet Map**:
  - Color-coded `L.circleMarker` pins by taxonomic group with a live map legend (`#map-legend`).
  - Clicking an observation card focuses and zooms the map (minimum zoom `16`), waits for `moveend`, and opens the corresponding marker popup.
  - Clicking a map marker highlights the matching card (`.card-active`) and scrolls it into view.
- **Multi-Basemap Cartography & Navigation**:
  - Switchable layers: **OSM** (ArcGIS World Street Map), **Plan IGN** (France WMTS `GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2`), and **Satellite** (ArcGIS World Imagery).
  - Place/address search powered by **Nominatim** (`https://nominatim.openstreetmap.org/search`).
  - Browser GPS geolocation marker (**My GPS location**) and **World view** reset (`[20, 0]`, zoom `2`).
- **Media Carousels & Fullscreen Lightbox**:
  - Synchronized photo carousels directly on list cards and inside Leaflet popups, with photo counters.
  - Keyboard-navigable fullscreen lightbox (`Esc`, `←`, `→`) with caption and image counter.
- **Instant Taxon Tooltips**: Custom floating tooltip (`#taxon-tooltip`) on group icons in cards and popups, with viewport-edge clamping and automatic dismissal on list scroll or window resize.
- **Shareable URL State Synchronization**:
  - Bi-directional query parameter sync (`source`, `lang`, `user`, `taxon`, `filter`, `layer`, `area`, `swlat`/`swlng`/`nelat`/`nelng`, or `lat`/`lng`/`zoom`) via `window.history.replaceState`.
  - One-click **Share** button copying the current URL to the clipboard.
- **Multi-Language UI (`FR`, `EN`, `ES`, `DE`, `IT`)**:
  - Auto-detects browser language via `navigator.language`, with fallback to `en` (and `fr` for missing dictionary keys).
  - Localizes UI labels, dates, taxon names, and performs asynchronous GBIF vernacular name lookups (`/v1/species/{key}/vernacularNames`) plus dataset title hydration (`/v1/dataset/{key}`) with in-memory caching.
- **Responsive Mobile Layout**: Dedicated **List** / **Map** view toggle below `1024px` and floating scroll-to-top/bottom controls on the observation feed.

### Architecture & Implementation Notes

- **Zero-Build Single File**: All HTML, CSS, and JavaScript live in a single file with no backend or bundler.
- **External Dependencies (CDN)**: Tailwind CSS, Google Fonts (`Inter`), and Leaflet `1.9.4`.
- **Shared Normalization Schema**: Both connectors map API responses to a unified record structure (`_coords`, `_taxonGroup`, `_photos`, `_thumb`, `_title`, `_sci`, `_date`, `_user`, `_dataset`, `_url`, `_quality`).
- **Pagination & Deduplication**: Uses `state.obsMap` to deduplicate records across pages (`inatPage` up to 50 pages / `gbifOffset`, `pageSize: 200`).
- **Request Cancellation**: Aborts in-flight fetches with `AbortController` whenever filters, source, or search area change.
