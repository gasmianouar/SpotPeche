// Télécharge des photos LIBRES (CC0, CC-BY, CC-BY-SA) d'iNaturalist pour chaque espèce du catalogue.
// Gratuit, sans clé. Résultat : .tmp/photos-especes/<id>-<n>.jpg + manifest.json (licence, auteur, lien).
// Lancement : node scripts/catalog/download_species_photos.mjs
import { mkdir, writeFile } from 'node:fs/promises';

const SPECIES = [{"id": "bar", "name": "Bar (loup)", "latin": "Dicentrarchus labrax"}, {"id": "bar-mouchete", "name": "Bar moucheté", "latin": "Dicentrarchus punctatus"}, {"id": "daurade", "name": "Daurade royale", "latin": "Sparus aurata"}, {"id": "sar", "name": "Sar commun", "latin": "Diplodus sargus"}, {"id": "sar-tete-noire", "name": "Sar à tête noire", "latin": "Diplodus vulgaris"}, {"id": "sar-tambour", "name": "Sar tambour", "latin": "Diplodus cervinus"}, {"id": "sar-museau-pointu", "name": "Sar à museau pointu", "latin": "Diplodus puntazzo"}, {"id": "sparaillon", "name": "Sparaillon", "latin": "Diplodus annularis"}, {"id": "marbre", "name": "Marbré", "latin": "Lithognathus mormyrus"}, {"id": "pageot", "name": "Pageot commun", "latin": "Pagellus erythrinus"}, {"id": "pageot-acarne", "name": "Pageot acarné", "latin": "Pagellus acarne"}, {"id": "griset", "name": "Griset (dorade grise)", "latin": "Spondyliosoma cantharus"}, {"id": "pagre", "name": "Pagre", "latin": "Pagrus pagrus"}, {"id": "dente", "name": "Denté", "latin": "Dentex dentex"}, {"id": "saupe", "name": "Saupe", "latin": "Sarpa salpa"}, {"id": "oblade", "name": "Oblade", "latin": "Oblada melanura"}, {"id": "bogue", "name": "Bogue", "latin": "Boops boops"}, {"id": "mulet", "name": "Mulet", "latin": "Mugilidae"}, {"id": "maquereau", "name": "Maquereau", "latin": "Scomber scombrus"}, {"id": "maquereau-espagnol", "name": "Maquereau espagnol", "latin": "Scomber colias"}, {"id": "chinchard", "name": "Chinchard", "latin": "Trachurus"}, {"id": "bonite", "name": "Bonite à dos rayé", "latin": "Sarda sarda"}, {"id": "thon-rouge", "name": "Thon rouge", "latin": "Thunnus thynnus"}, {"id": "liche", "name": "Liche amie", "latin": "Lichia amia"}, {"id": "seriole", "name": "Sériole", "latin": "Seriola dumerili"}, {"id": "barracuda", "name": "Barracuda européen", "latin": "Sphyraena sphyraena"}, {"id": "becune", "name": "Bécune à bouche jaune", "latin": "Sphyraena viridensis"}, {"id": "orphie", "name": "Orphie", "latin": "Belone belone"}, {"id": "tassergal", "name": "Tassergal", "latin": "Pomatomus saltatrix"}, {"id": "lieu", "name": "Lieu (jaune ou noir)", "latin": "Pollachius"}, {"id": "merlan", "name": "Merlan", "latin": "Merlangius merlangus"}, {"id": "tacaud", "name": "Tacaud", "latin": "Trisopterus luscus"}, {"id": "cabillaud", "name": "Cabillaud", "latin": "Gadus morhua"}, {"id": "vieille", "name": "Vieille", "latin": "Labrus bergylta"}, {"id": "labre-mele", "name": "Labre mêlé", "latin": "Labrus mixtus"}, {"id": "crenilabre", "name": "Crénilabre paon", "latin": "Symphodus tinca"}, {"id": "girelle", "name": "Girelle", "latin": "Coris julis"}, {"id": "sole", "name": "Sole", "latin": "Solea solea"}, {"id": "plie", "name": "Plie (carrelet)", "latin": "Pleuronectes platessa"}, {"id": "turbot", "name": "Turbot", "latin": "Scophthalmus maximus"}, {"id": "congre", "name": "Congre", "latin": "Conger conger"}, {"id": "murene", "name": "Murène", "latin": "Muraena helena"}, {"id": "rascasse", "name": "Rascasse brune", "latin": "Scorpaena porcus"}, {"id": "rouget", "name": "Rouget de roche", "latin": "Mullus surmuletus"}, {"id": "vive", "name": "Grande vive", "latin": "Trachinus draco"}, {"id": "merou", "name": "Mérou brun", "latin": "Epinephelus marginatus"}, {"id": "serran", "name": "Serran écriture", "latin": "Serranus scriba"}, {"id": "corb", "name": "Corb", "latin": "Sciaena umbra"}, {"id": "maigre", "name": "Maigre", "latin": "Argyrosomus regius"}, {"id": "roussette", "name": "Petite roussette", "latin": "Scyliorhinus canicula"}, {"id": "seiche", "name": "Seiche", "latin": "Sepia officinalis"}, {"id": "calmar", "name": "Calmar", "latin": "Loligo vulgaris"}, {"id": "brochet", "name": "Brochet", "latin": "Esox lucius"}, {"id": "sandre", "name": "Sandre", "latin": "Sander lucioperca"}, {"id": "perche", "name": "Perche", "latin": "Perca fluviatilis"}, {"id": "carpe", "name": "Carpe", "latin": "Cyprinus carpio"}, {"id": "truite", "name": "Truite", "latin": "Salmo trutta"}, {"id": "blackbass", "name": "Black-bass", "latin": "Micropterus salmoides"}, {"id": "silure", "name": "Silure", "latin": "Silurus glanis"}, {"id": "gardon", "name": "Gardon", "latin": "Rutilus rutilus"}];
const LICENSES = new Set(['cc0', 'cc-by', 'cc-by-sa']);
const PER_SPECIES = 6;
const OUT = '.tmp/photos-especes';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': 'SpotPeche/1.0 (catalogue des especes)' } });
    if (res.ok) return res.json();
    await sleep(3000);
  }
  throw new Error(`echec ${url}`);
}

await mkdir(OUT, { recursive: true });
const manifest = [];
for (const s of SPECIES) {
  const params = new URLSearchParams({
    taxon_name: s.latin,
    quality_grade: 'research',
    photo_license: 'cc0,cc-by,cc-by-sa',
    photos: 'true',
    order_by: 'votes',
    per_page: '30',
  });
  let data;
  try {
    data = await getJson(`https://api.inaturalist.org/v1/observations?${params}`);
  } catch (e) {
    console.log(`${s.id} : ${e.message}`);
    continue;
  }
  let n = 0;
  for (const obs of data.results ?? []) {
    const photo = (obs.photos ?? []).find((p) => LICENSES.has(p.license_code));
    if (!photo) continue;
    const url = photo.url.replace('/square.', '/medium.');
    try {
      const img = await fetch(url);
      if (!img.ok) continue;
      n++;
      const file = `${s.id}-${n}.jpg`;
      await writeFile(`${OUT}/${file}`, Buffer.from(await img.arrayBuffer()));
      manifest.push({
        id: s.id,
        file,
        latin: s.latin,
        license: photo.license_code,
        attribution: photo.attribution,
        observation: `https://www.inaturalist.org/observations/${obs.id}`,
      });
    } catch {}
    if (n >= PER_SPECIES) break;
    await sleep(400);
  }
  console.log(`${s.id} (${s.name}) : ${n} photo(s)`);
  await writeFile(`${OUT}/manifest.json`, JSON.stringify(manifest, null, 2));
  await sleep(1100); // limite d'iNaturalist : environ 1 requete par seconde
}
console.log(`TERMINE : ${manifest.length} photos dans ${OUT}`);
