"""Recadre les photos choisies des especes en 540 x 300 (JPEG) dans assets/catalog/photos.

Etapes (gratuites, sans cle) :
  1. node scripts/catalog/download_species_photos.mjs        -> .tmp/photos-especes (6 photos libres par espece)
  2. node scripts/catalog/download_species_photos_exact.mjs  -> .tmp/photos-especes-2 (recherche exacte, especes mal trouvees)
  3. choisir une photo par espece (PICKS), puis : python scripts/catalog/build_species_photos.py
  4. reporter les credits (manifest.json) dans src/features/spots/presentation/catalog/speciesPhotos.ts
"""
import os
import re
from PIL import Image, ImageOps

PICKS = {
 'bar':'bar-2','bar-mouchete':'bar-mouchete-2','daurade':'daurade-2','sar':'sar-1','sar-tete-noire':'sar-tete-noire-2',
 'sar-tambour':'sar-tambour-2','sar-museau-pointu':'sar-museau-pointu-4','sparaillon':'sparaillon-6','marbre':'marbre-3',
 'pageot':'pageot-3','pageot-acarne':'pageot-acarne-3','griset':'griset-6','pagre':'pagre-r3','dente':'dente-5','saupe':'saupe-5',
 'oblade':'oblade-5','bogue':'bogue-4','mulet':'mulet-r8','maquereau':'maquereau-1','maquereau-espagnol':'maquereau-espagnol-1',
 'chinchard':'chinchard-4','bonite':'bonite-r10','thon-rouge':'thon-rouge-2','liche':'liche-2','seriole':'seriole-2',
 'barracuda':'barracuda-2','becune':'becune-4','orphie':'orphie-r2','tassergal':'tassergal-5','lieu':'lieu-6',
 'merlan':'merlan-2','tacaud':'tacaud-1','cabillaud':'cabillaud-3','vieille':'vieille-2','labre-mele':'labre-mele-4',
 'crenilabre':'crenilabre-2','girelle':'girelle-3','sole':'sole-r6','plie':'plie-5','turbot':'turbot-r9','congre':'congre-r2',
 'murene':'murene-2','rascasse':'rascasse-6','rouget':'rouget-4','vive':'vive-1','merou':'merou-4','serran':'serran-3',
 'corb':'corb-1','maigre':'maigre-2','roussette':'roussette-5','seiche':'seiche-2','calmar':'calmar-r11',
 'brochet':'brochet-6','sandre':'sandre-2','perche':'perche-5','carpe':'carpe-5','truite':'truite-4','blackbass':'blackbass-2',
 'silure':'silure-6','gardon':'gardon-r5',
}
# Centre du recadrage (x, y en fraction de l'image) quand le poisson n'est pas au milieu.
FOCUS = {'tassergal': (.5, .3), 'maigre': (.5, .1), 'maquereau': (.4, .5)}

# Photos a tourner avant recadrage (poisson photographie a la verticale).
ROTATE = {'tassergal': -90}
OUT_W, OUT_H = 540, 300


def source(name: str) -> str:
    folder = '.tmp/photos-especes-2' if re.search(r'-r\d+$', name) else '.tmp/photos-especes'
    return f'{folder}/{name}.jpg'


def crop(im: Image.Image, fx: float, fy: float) -> Image.Image:
    w, h = im.size
    ratio = OUT_W / OUT_H
    cw, ch = (int(h * ratio), h) if w / h > ratio else (w, int(w / ratio))
    x = min(max(int(fx * w - cw / 2), 0), w - cw)
    y = min(max(int(fy * h - ch / 2), 0), h - ch)
    return im.crop((x, y, x + cw, y + ch)).resize((OUT_W, OUT_H), Image.LANCZOS)


if __name__ == '__main__':
    os.makedirs('assets/catalog/photos', exist_ok=True)
    for species, name in PICKS.items():
        im = ImageOps.exif_transpose(Image.open(source(name))).convert('RGB')
        if species in ROTATE:
            im = im.rotate(ROTATE[species], expand=True)
        crop(im, *FOCUS.get(species, (0.5, 0.5))).save(
            f'assets/catalog/photos/{species}.jpg', quality=72, optimize=True, progressive=True
        )
    print(f'{len(PICKS)} photos dans assets/catalog/photos')
