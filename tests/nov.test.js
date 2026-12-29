// Run with: node --test tests/   (Node 18+, no dependency)
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'nov.html'), 'utf8');
const cut = (from, to) => {
  const a = html.indexOf(from), b = html.indexOf(to, a);
  assert.ok(a >= 0 && b > a, `block not found: ${from}`);
  return html.slice(a, b);
};

const http = new Function('fetch', `${cut('// API requests with automatic retries', 'const inBatches')}
  return { fetchJson, fetchWithRetry, errorKey };`);
const reply = (status, body = {}) => ({ status, ok: status < 400, headers: { get: () => null },
  json: async () => body, text: async () => 'detail' });

test('retries a temporary error', async () => {
  const queue = [reply(503), reply(200, { a: 1 })];
  const { fetchWithRetry } = http(async () => queue.shift());
  const res = await fetchWithRetry('u', { delay: 1 });
  assert.strictEqual(res.status, 200);
});

test('does not retry a bad request and keeps the detail', async () => {
  let calls = 0;
  const { fetchJson, errorKey } = http(async () => { calls += 1; return reply(400); });
  await assert.rejects(fetchJson('u'), (e) => e.message === 'HTTP 400 detail' && errorKey(e) === 'errorRequest');
  assert.strictEqual(calls, 1);
});

test('GBIF pages are newest first, without duplicates', async () => {
  const data = Array.from({ length: 4000 }, (_, i) => ({ key: i,
    eventDate: `${2020 + (i % 4)}-${String(1 + (i % 12)).padStart(2, '0')}-10` }));
  const fetchJson = async (url) => {
    const p = new URL(url).searchParams;
    const rows = data.filter((o) => (!p.get('year') || o.eventDate.startsWith(p.get('year')))
      && (!p.get('month') || Number(o.eventDate.slice(5, 7)) === Number(p.get('month'))));
    const counts = {};
    rows.forEach((o) => {
      const k = p.get('facet') === 'year' ? o.eventDate.slice(0, 4) : Number(o.eventDate.slice(5, 7));
      counts[k] = (counts[k] || 0) + 1;
    });
    const offset = Number(p.get('offset') || 0), limit = Number(p.get('limit'));
    return { count: rows.length, results: rows.slice(offset, offset + limit),
      endOfRecords: offset + limit >= rows.length,
      facets: [{ counts: Object.entries(counts).map(([name, count]) => ({ name, count })) }] };
  };
  const state = { pageSize: 200, user: '', taxonGroup: '', lang: 'fr',
    gbifVernacularCache: new Map(), gbifDatasetCache: new Map() };
  const body = cut('async fetchBatch({ reset, signal }) {\n            const base', '// ---------- UI Controller');
  const gbif = new Function('state', 'fetchJson', 'normalizeGbifOcc', 'GBIF_SORT_LIMIT', 'GBIF_TAXON_KEYS', 'enrichGbif',
    `return ({${body.slice(0, body.lastIndexOf('},\n      };'))}});`)(
    state, fetchJson, (o) => o, 1500, {}, async () => {});

  const all = [];
  let batch = { hasMore: true };
  for (let reset = true; batch.hasMore; reset = false) {
    batch = await gbif.fetchBatch({ reset, signal: new AbortController().signal });
    all.push(...batch.results);
  }
  assert.strictEqual(new Set(all.map((o) => o.key)).size, 4000);
  assert.ok(all.every((o, i) => !i || all[i - 1].eventDate >= o.eventDate));
});

test('card renders with its photo controls and credit', () => {
  const state = { cardPhotoIdx: new Map([['1', 1]]), source: 'inat', activeId: null };
  const photos = cut('// ---------- Photo Component', 'const formatHumanDate');
  const card = cut('buildCardHtml(obs) {', '\n      };\n\n      // ---------- Localization');
  const build = new Function('state', 'escapeHtml', 't', 'getTaxonLabel', 'formatHumanDate', 'TAXON_ICONS', 'TAXON_COLORS',
    `const ui = {}; ${photos} return ({ ${card.slice(0, card.indexOf('\n        },') + 11)} }).buildCardHtml;`)(
    state, String, (k) => k, String, String, { default: 'x' }, { default: '#000' });
  const out = build({ id: 1, _title: 'Test', _photos: [{ thumb: 'a.jpg' }, { thumb: 'b.jpg', credit: 'CC BY' }] });
  assert.match(out, /b\.jpg/);
  assert.match(out, /2\/2/);
  assert.match(out, /CC BY/);
});

test('exports CSV and GeoJSON, keeping negative coordinates numeric', () => {
  const files = [];
  const state = { source: 'inat', lang: 'fr', totalResults: 1, observations: [{ id: 1, _source: 'inat',
    _coords: [44.5, -6.1], _user: '=cmd', _taxonGroup: 'Mammalia', iconic_taxon_name: 'Mammalia', taxon: { preferred_common_name: 'Écureuil, roux' }, obscured: true,
    public_positional_accuracy: 28000, positional_accuracy: 5, _photos: [] }] };
  const run = new Function('state', 'dom', 't', 'Blob', 'URL', 'document', 'setTimeout',
    `${cut('const exporter = (() => {', '// ---------- Lightbox')} return exporter;`);
  const exporter = run(state, { exportLabel: { classList: { add() {}, remove() {} } } }, String,
    function Blob(parts) { this.text = parts[0]; },
    { createObjectURL: (b) => { files.push(b.text); return 'u'; }, revokeObjectURL() {} },
    { createElement: () => ({ click() {}, remove() {} }), body: { appendChild() {}, removeChild() {} } },
    () => 0);
  exporter.exportCsv();
  exporter.exportGeojson();
  assert.match(files[0], /"Écureuil, roux"/);
  assert.match(files[0], /'=cmd/);
  assert.match(files[0], /,-6\.1,/);
  assert.match(files[0], /,Animalia,Mammals,/);
  assert.match(files[0], /,28000,Coordinates obscured,/);
  assert.deepStrictEqual(JSON.parse(files[1]).features[0].geometry.coordinates, [-6.1, 44.5]);
});
