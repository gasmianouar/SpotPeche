// 2e passe : recherche EXACTE de l'espece (identifiant iNaturalist), photos libres uniquement.
import { mkdir, writeFile } from 'node:fs/promises';
const SPECIES = [["bonite", "Sarda sarda"], ["orphie", "Belone belone"], ["sole", "Solea solea"], ["congre", "Conger conger"], ["mulet", "Chelon labrosus"], ["gardon", "Rutilus rutilus"], ["calmar", "Loligo vulgaris"], ["turbot", "Scophthalmus maximus"], ["pagre", "Pagrus pagrus"]];
const LICENSES = new Set(['cc0', 'cc-by', 'cc-by-sa']);
const OUT = '.tmp/photos-especes-2';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (url) => (await fetch(url, { headers: { 'User-Agent': 'SpotPeche/1.0' } })).json();
await mkdir(OUT, { recursive: true });
const manifest = [];
for (const [id, latin] of SPECIES) {
  const taxa = await get(`https://api.inaturalist.org/v1/taxa?${new URLSearchParams({ q: latin, is_active: 'true', per_page: '30' })}`);
  const taxon = (taxa.results ?? []).find((t) => t.name.toLowerCase() === latin.toLowerCase());
  await sleep(1100);
  if (!taxon) { console.log(`${id} : espece introuvable`); continue; }
  const obs = await get(`https://api.inaturalist.org/v1/observations?${new URLSearchParams({ taxon_id: String(taxon.id), quality_grade: 'research', photo_license: 'cc0,cc-by,cc-by-sa', photos: 'true', order_by: 'votes', per_page: '40' })}`);
  let n = 0;
  for (const o of obs.results ?? []) {
    const photo = (o.photos ?? []).find((p) => LICENSES.has(p.license_code));
    if (!photo) continue;
    const img = await fetch(photo.url.replace('/square.', '/medium.'));
    if (!img.ok) continue;
    n++;
    const file = `${id}-r${n}.jpg`;
    await writeFile(`${OUT}/${file}`, Buffer.from(await img.arrayBuffer()));
    manifest.push({ id, file, latin, taxonId: taxon.id, license: photo.license_code, attribution: photo.attribution, observation: `https://www.inaturalist.org/observations/${o.id}` });
    if (n >= 12) break;
    await sleep(300);
  }
  console.log(`${id} (${latin}, taxon ${taxon.id}) : ${n} photo(s)`);
  await writeFile(`${OUT}/manifest.json`, JSON.stringify(manifest, null, 2));
  await sleep(1100);
}
console.log('TERMINE');
