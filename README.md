# Nature Observations Viewer (iNaturalist & GBIF)

Simple webpage to display iNaturalist or GBIF observations from an user or area, with dynamic query of their API.

A single-file, zero-build web application for exploring biodiversity observations from **iNaturalist** and **GBIF**, pairing a responsive observation feed with an interactive **Leaflet** map.

<img width="1649" height="948" alt="image" src="https://github.com/user-attachments/assets/ea8487e7-4090-4bd2-a042-16f941fcd422" />

Generated with Gemini.

Available at https://camillemonchicourt.github.io/Nature-Observations-Viewer/nov.html.

## Features

- **Dual Data Source Switching**: Switch seamlessly between **iNaturalist** (API v2 with automatic fallback to API v1) and **GBIF** (Occurrence Search API) without reloading the page.
- **Observer & Area Search**: Search observations by observer username (`user_login` on iNaturalist, `recordedBy` on GBIF), clear the filter to browse globally, or query within the current map viewport (**Search this area**).
- **Taxonomic Group Filtering & Classification**: Filter by curated groups (Birds, Mammals, Reptiles & amphibians, Fish, Insects, Spiders/worms/snails, Crustaceans, Marine invertebrates, Trees, Flowers & plants, Algae, Fungi), including client-side refinement and GBIF fallback keys for fish (`Actinopterygii`).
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

The entire application lives in a single HTML file (`refactorisation_et_nettoyage_du_code_source.html` / `inaturalist_viewer.html`) with no backend or bundler required:

1. **Styling & Dependencies**:
   - **Tailwind CSS** (CDN) for layout and responsive utilities.
   - **Leaflet** (CDN) for vector/raster circle markers, popups, and basemap layers.
   - **Inter** (Google Fonts) for typography.

2. **State & Localization (`state`, `I18N`, `applyLanguage`)**:
   - Holds active filters, pagination cursors (`inatPage`, `gbifOffset`), deduplicated records (`observations`, `obsMap`), carousel indices (`cardPhotoIdx`), and in-memory caches (`gbifVernacularCache`, `gbifDatasetCache`).
   - `t()` resolves localized strings and formatters with fallback to French.

3. **URL Persistence (`urlState`)**:
   - `readInitial()` parses query parameters before the first fetch so filters, language, source, and map framing are restored immediately.
   - `syncToUrl()` writes updates back with `window.history.replaceState` on filter changes and map `moveend` events.

4. **API Connectors & Normalization (`connectors`, `normalizeInatObs`, `normalizeGbifOcc`)**:
   - **iNaturalist**: Builds query parameters from `user`, `taxonGroup`, `filter`, and `bounds`, requests `/v2/observations` with field projection, and falls back to `/v1/observations` on network/HTTP errors.
   - **GBIF**: Queries `/v1/occurrence/search` with `hasCoordinate=true` and optional bounding-box `POLYGON`, runs fallback `taxonKey` queries for `Actinopterygii` when empty, sorts results reverse-chronologically, and hydrates missing vernacular names and dataset titles asynchronously.
   - Both connectors normalize records into a shared internal schema (`_coords`, `_taxonGroup`, `_photos`, `_title`, `_sci`, `_date`, `_user`, `_dataset`, `_url`, `_quality`).

5. **Rendering & Event Delegation (`ui`, `mapCtrl`)**:
   - `ui.render()` applies client-side taxon/quality filtering, stabilizes totals for client-side subgroups once pagination ends, rebuilds the card grid, and delegates clicks for carousels, lightbox triggers, external links, and map focusing.
   - `mapCtrl` manages Leaflet layers, recreates `L.circleMarker` instances per render, binds carousel-aware popups, and coordinates `moveend` before calling `openPopup()` in `focusObservation()`.
