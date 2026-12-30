# Nature Observations Viewer (iNaturalist & GBIF)

Simple webpage to display iNaturalist or GBIF observations from an user or area, with dynamic query of their API.

A single-file, zero-build web application for exploring biodiversity observations from **iNaturalist** and **GBIF**, pairing a responsive observation feed with an interactive **Leaflet** map.

<img width="1649" height="948" alt="image" src="https://github.com/user-attachments/assets/ea8487e7-4090-4bd2-a042-16f941fcd422" />

🤖 Generated with Gemini, improved with Claude.

🔗 Available at https://camillemonchicourt.github.io/Nature-Observations-Viewer/nov.html.

## Features

- **Dual Data Source Switching**: Switch seamlessly between **iNaturalist** (API v2 with automatic fallback to API v1) and **GBIF** (Occurrence Search API) without reloading the page.
- **Observer & Area Search**: Search observations by observer username (`user_login` on iNaturalist, `recordedBy` on GBIF), clear the filter to browse globally, or query within the current map viewport (**Search this area**).
- **Taxonomic Group Filtering**: Birds, Mammals, Reptiles & amphibians, Fish, Insects, Spiders & arachnids, Crustaceans, Molluscs, Plants and Fungi, all filtered by the APIs themselves (iNaturalist does not include sharks and rays in Fish; GBIF Crustaceans means Malacostraca only).
- **Validation Status Filtering (iNaturalist)**: Filter by *All*, *Research grade*, or *Needs ID*.
- **Synchronized List & Map View**:
  - Color-coded markers by taxonomic group with a live map legend.
  - Clicking a card centers and zooms the map to the observation on the first click and opens its popup.
  - Clicking a marker highlights and scrolls the corresponding card into view.
- **Multi-Basemap Cartography & Navigation**:
  - Switch between **OSM** (ArcGIS World Street Map), **Plan IGN** (France WMTS), and **Satellite** (ArcGIS World Imagery).
  - Place/address search via **Nominatim**.
  - GPS geolocation marker (**My position**) and **World view** reset.
- **Media Carousels & Fullscreen Lightbox**: Cycle through multiple photos directly on list cards or inside map popups, and open a keyboard-navigable lightbox (`Esc`, `←`, `→`).
- **Instant Taxon Tooltips**: Custom floating tooltips (`#taxon-tooltip`) on group icons in both cards and popups, with viewport edge clamping and scroll/resize dismissal.
- **Shareable URL State**: Bi-directional URL query synchronization (`source`, `lang`, `user`, `taxon`, `filter`, `layer`, `area`, bounds or center/zoom) via `history.replaceState`, plus a one-click **Share** copy button.
- **Multi-Language UI (`FR`, `EN`, `ES`, `DE`, `IT`)**: Auto-detects browser language and localizes labels, dates, taxon names, and GBIF vernacular name lookups.
- **Mobile-Responsive Layout**: Dedicated **List** / **Map** toggle on smaller viewports and floating scroll-to-top/bottom controls on the feed.

## How It Works

The entire application lives in a single HTML file (`nov.html`) with no backend or bundler required:

1. **Styling & Dependencies**:
   - **Tailwind CSS** (CDN) for layout and responsive utilities.
   - **Leaflet** (CDN) for vector/raster circle markers, popups, and basemap layers.
   - **Inter** (Google Fonts) for typography.

2. **State & Localization (`state`, `I18N`, `applyLanguage`)**:
   - Holds active filters, pagination cursors (`inatPage`, `gbifCursor`), deduplicated records (`observations`, `obsMap`), carousel indices (`cardPhotoIdx`), and in-memory caches (`gbifVernacularCache`, `gbifDatasetCache`).
   - `t()` resolves localized strings and formatters with fallback to French.

3. **URL Persistence (`urlState`)**:
   - `readInitial()` parses query parameters before the first fetch so filters, language, source, and map framing are restored immediately.
   - `syncToUrl()` writes updates back with `window.history.replaceState` on filter changes and map `moveend` events.

4. **API Connectors & Normalization (`connectors`, `normalizeInatObs`, `normalizeGbifOcc`)**:
   - **iNaturalist**: Builds query parameters from `user`, `taxonGroup`, `filter`, and `bounds`, requests `/v2/observations` with field projection, and falls back to `/v1/observations` on network/HTTP errors.
   - **GBIF**: Queries `/v1/occurrence/search` with `hasCoordinate=true`, combines several `taxonKey` values per group, and returns the most recent observations first (full sort up to 1,500 results, then year and month slices; beyond that size, undated records are not listed).
   - Both connectors normalize records into a shared internal schema (`_coords`, `_taxonGroup`, `_photos`, `_title`, `_sci`, `_date`, `_user`, `_dataset`, `_url`, `_quality`).

5. **Rendering & Event Delegation (`ui`, `mapCtrl`)**:
   - `ui.render()` rebuilds the card grid, and delegates clicks for carousels, lightbox triggers, external links, and map focusing.
   - `mapCtrl` manages Leaflet layers, recreates `L.circleMarker` instances per render, binds carousel-aware popups, and coordinates `moveend` before calling `openPopup()` in `focusObservation()`.

# Nature Poster & Booklet Studio

**Nature Poster & Booklet Studio** (`nov-poster.html`) is a standalone, client-side web companion to `nov.html` designed to turn exported biodiversity observations into clean posters and printable booklets. Keeping layout and export in a separate app preserves the speed and ergonomics of the main explorer while sharing its visual identity (`Inter`, `stone`/`emerald` palette, and taxonomic badges).

<img width="1636" height="1001" alt="image" src="https://github.com/user-attachments/assets/d66b0abc-4f64-4682-ac4b-b9ae8262aa1d" />

🤖 Generated with Gemini.

🔗 Available at https://camillemonchicourt.github.io/Nature-Observations-Viewer/nov-poster.html.

### Key Features

* **GeoJSON import & demo data**: Drag-and-drop or file-picker import for `.geojson`/`.json` files exported from `nov.html`, plus a built-in garden sample dataset.
* **Poster & booklet layouts**: Switch between a single-sheet poster grid and multi-page booklet sheets (grouped by taxon/date or paginated into 12-card blocks).
* **Grouping, sorting & column control**: Organize tiles by none, taxonomic group, or observation date; sort manually or by date/name; adjust grid density from 3 to 6 columns.
* **Lightweight tile editing**: Cycle through multiple photos per observation (`associatedMedia`), reorder tiles (`‹`/`›`), hide entries (`×`), and restore hidden items.
* **Print/PDF & PNG export**: Print-ready `@media print` pagination for PDF output and a best-effort high-DPI PNG export with CORS feedback.

### Architecture

* **Single-file HTML/JS/CSS**: Bundles Tailwind CSS (CDN), Google Fonts (`Inter`), and vanilla JavaScript with no build step or backend.
* **Normalized client state**: Parses GeoJSON features into a common item model (`uid`, `title`, `scientificName`, `taxonGroup`, `date`, `observer`, `photos`, `credits`) paired with UI-only edit maps (`hiddenIds`, `photoChoice`, manual order).
* **Reactive rendering & event delegation**: Uses a single `render()` pipeline and delegated click handlers on `#print-root` to drive poster/booklet sheets and inline tile actions.

------

<img alt="NOV presentation" src="https://raw.githubusercontent.com/camillemonchicourt/Nature-Observations-Viewer/refs/heads/gh-pages/docs/NOV-presentation.jpg" />
