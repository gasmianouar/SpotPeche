// Photos LIBRES des appats : iNaturalist (appats vivants) et Wikimedia Commons (leurres, appats prepares).
// Gratuit, sans cle. Resultat : .tmp/photos-appats/<id>-<n>.jpg + manifest.json (licence, auteur, lien).
import { mkdir, writeFile } from 'node:fs/promises';
const INAT = [["americain", "Glycera"], ["mourron", "Marphysa"]];
const COMMONS = [["spoon", ["fishing spoon lure", "spoon lure", "Spinner fishing lure"]], ["maggot", ["Maggot", "maggots", "fly larvae"]], ["corn", ["sweet corn kernels", "maize kernels", "corn kernels"]], ["boilie", ["Boilie", "boilies"]], ["fly", ["fishing fly", "dry fly fishing", "artificial flies"]], ["mitraillette", ["sabiki", "mackerel feathers", "fishing feathers"]]];
const OUT = '.tmp/photos-appats-2';
const PER = 10;
const UA = { 'User-Agent': 'SpotPeche/1.0 (appli de peche; catalogue des appats)' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (url) => (await fetch(url, { headers: UA })).json();
const FREE_INAT = new Set(['cc0', 'cc-by', 'cc-by-sa']);
const isFreeCommons = (lic) => /^(cc0|public domain|pd\b|pd-|cc[ -]by(-sa)?\b)/i.test(lic.trim()) && !/\b(nc|nd)\b/i.test(lic);
const strip = (html) => (html ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

await mkdir(OUT, { recursive: true });
const manifest = [];
async function save(id, n, url, meta) {
  const img = await fetch(url, { headers: UA });
  if (!img.ok) return false;
  const file = `${id}-${n}.jpg`;
  await writeFile(`${OUT}/${file}`, Buffer.from(await img.arrayBuffer()));
  manifest.push({ id, file, ...meta });
  return true;
}

for (const [id, latin] of INAT) {
  const taxa = await get(`https://api.inaturalist.org/v1/taxa?${new URLSearchParams({ q: latin, is_active: 'true', per_page: '30' })}`);
  const taxon = (taxa.results ?? []).find((t) => t.name.toLowerCase() === latin.toLowerCase());
  await sleep(1100);
  if (!taxon) { console.log(`${id} : taxon introuvable`); continue; }
  const obs = await get(`https://api.inaturalist.org/v1/observations?${new URLSearchParams({ taxon_id: String(taxon.id), quality_grade: 'research', photo_license: 'cc0,cc-by,cc-by-sa', photos: 'true', order_by: 'votes', per_page: '40' })}`);
  let n = 0;
  for (const o of obs.results ?? []) {
    const p = (o.photos ?? []).find((x) => FREE_INAT.has(x.license_code));
    if (!p) continue;
    if (await save(id, n + 1, p.url.replace('/square.', '/medium.'), { source: 'inaturalist', license: p.license_code, attribution: p.attribution, url: `https://www.inaturalist.org/observations/${o.id}` })) n++;
    if (n >= PER) break;
    await sleep(300);
  }
  console.log(`${id} (iNaturalist ${latin}) : ${n} photo(s)`);
  await writeFile(`${OUT}/manifest.json`, JSON.stringify(manifest, null, 2));
  await sleep(1100);
}

for (const [id, queries] of COMMONS) {
  let n = 0;
  const seen = new Set();
  for (const q of queries) {
    if (n >= PER) break;
    const params = new URLSearchParams({ action: 'query', format: 'json', generator: 'search', gsrsearch: `${q} filetype:bitmap`, gsrnamespace: '6', gsrlimit: '25', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '640' });
    let data;
    try { data = await get(`https://commons.wikimedia.org/w/api.php?${params}`); } catch { continue; }
    const pages = Object.values(data.query?.pages ?? {}).sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
    for (const page of pages) {
      if (n >= PER) break;
      const info = page.imageinfo?.[0];
      const meta = info?.extmetadata ?? {};
      const lic = strip(meta.LicenseShortName?.value);
      if (!info?.thumburl || seen.has(page.title) || !isFreeCommons(lic)) continue;
      seen.add(page.title);
      const artist = strip(meta.Artist?.value) || 'auteur inconnu';
      if (await save(id, n + 1, info.thumburl, { source: 'wikimedia', license: lic, attribution: `${artist}, ${lic} (Wikimedia Commons)`, url: info.descriptionurl, title: page.title })) n++;
      await sleep(600);
    }
    await sleep(2500);
  }
  console.log(`${id} (Commons) : ${n} photo(s)`);
  await writeFile(`${OUT}/manifest.json`, JSON.stringify(manifest, null, 2));
}
console.log(`TERMINE : ${manifest.length} photos`);
