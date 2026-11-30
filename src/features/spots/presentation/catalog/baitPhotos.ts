import type { ImageSourcePropType } from 'react-native';

import type { PhotoCredit } from './speciesPhotos';

/**
 * PHOTOS des appâts : iNaturalist pour les appâts vivants (vers, crevette, crabe, coquillages, poisson),
 * Wikimedia Commons pour les leurres et appâts préparés. Licences LIBRES uniquement (domaine public, CC0,
 * CC BY, CC BY-SA) : gratuites, y compris pour une appli payante, en créditant les auteurs (« À propos »).
 * Un appât sans photo libre convenable (mitraillette) garde son dessin.
 */
export const BAIT_PHOTOS: Record<string, ImageSourcePropType> = {
  'bibi': require('../../../../../assets/catalog/photos/baits/bibi.jpg'),
  'dure': require('../../../../../assets/catalog/photos/baits/dure.jpg'),
  'arenicole': require('../../../../../assets/catalog/photos/baits/arenicole.jpg'),
  'gravette': require('../../../../../assets/catalog/photos/baits/gravette.jpg'),
  'crevette': require('../../../../../assets/catalog/photos/baits/crevette.jpg'),
  'crabe': require('../../../../../assets/catalog/photos/baits/crabe.jpg'),
  'couteau': require('../../../../../assets/catalog/photos/baits/couteau.jpg'),
  'moule': require('../../../../../assets/catalog/photos/baits/moule.jpg'),
  'sardine': require('../../../../../assets/catalog/photos/baits/sardine.jpg'),
  'encornet': require('../../../../../assets/catalog/photos/baits/encornet.jpg'),
  'pain': require('../../../../../assets/catalog/photos/baits/pain.jpg'),
  'jig': require('../../../../../assets/catalog/photos/baits/jig.jpg'),
  'popper': require('../../../../../assets/catalog/photos/baits/popper.jpg'),
  'turlutte': require('../../../../../assets/catalog/photos/baits/turlutte.jpg'),
  'shad': require('../../../../../assets/catalog/photos/baits/shad.jpg'),
  'crank': require('../../../../../assets/catalog/photos/baits/crank.jpg'),
  'worm': require('../../../../../assets/catalog/photos/baits/worm.jpg'),
  'americain': require('../../../../../assets/catalog/photos/baits/americain.jpg'),
  'mourron': require('../../../../../assets/catalog/photos/baits/mourron.jpg'),
  'spoon': require('../../../../../assets/catalog/photos/baits/spoon.jpg'),
  'maggot': require('../../../../../assets/catalog/photos/baits/maggot.jpg'),
  'corn': require('../../../../../assets/catalog/photos/baits/corn.jpg'),
  'boilie': require('../../../../../assets/catalog/photos/baits/boilie.jpg'),
  'fly': require('../../../../../assets/catalog/photos/baits/fly.jpg'),
};

export const BAIT_PHOTO_CREDITS: readonly PhotoCredit[] = [
  { id: 'bibi', attribution: "(c) Alberto Alcalá, some rights reserved (CC BY)", license: "cc-by", url: "https://www.inaturalist.org/observations/211327153" },
  { id: 'dure', attribution: "(c) Kelvin Perrie, some rights reserved (CC BY)", license: "cc-by", url: "https://www.inaturalist.org/observations/60483396" },
  { id: 'arenicole', attribution: "(c) Duarte Frade, some rights reserved (CC BY)", license: "cc-by", url: "https://www.inaturalist.org/observations/8682158" },
  { id: 'gravette', attribution: "(c) Johan Kjær Prehn, some rights reserved (CC BY)", license: "cc-by", url: "https://www.inaturalist.org/observations/125595394" },
  { id: 'crevette', attribution: "(c) Alex Press, some rights reserved (CC BY)", license: "cc-by", url: "https://www.inaturalist.org/observations/390914070" },
  { id: 'crabe', attribution: "(c) Bex Goreham, some rights reserved (CC BY)", license: "cc-by", url: "https://www.inaturalist.org/observations/188970630" },
  { id: 'couteau', attribution: "(c) Yves Bas, some rights reserved (CC BY)", license: "cc-by", url: "https://www.inaturalist.org/observations/87561156" },
  { id: 'moule', attribution: "(c) Steven Lamonde, some rights reserved (CC BY)", license: "cc-by", url: "https://www.inaturalist.org/observations/93876011" },
  { id: 'sardine', attribution: "(c) Duarte Frade, some rights reserved (CC BY)", license: "cc-by", url: "https://www.inaturalist.org/observations/36113843" },
  { id: 'encornet', attribution: "HaJunkiyada, CC BY-SA 4.0 (Wikimedia Commons)", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Liat_Portal_for_Foodie_Disorder_-_Fresh_Calamari_from_San_Francisco_Farmer%E2%80%99s_Market.jpg" },
  { id: 'pain', attribution: "SKopp, CC BY-SA 3.0 (Wikimedia Commons)", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Bread_roll_with_crumb_hole.jpg" },
  { id: 'jig', attribution: "Dusty.crockett (talk), CC BY-SA 3.0 (Wikimedia Commons)", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Slabbing_jig_fishing_lure.jpg" },
  { id: 'popper', attribution: "Musky~jawiki, Public domain (Wikimedia Commons)", license: "Public domain", url: "https://commons.wikimedia.org/wiki/File:Popper_lure.jpg" },
  { id: 'turlutte', attribution: "RoccoTorezz, CC BY-SA 4.0 (Wikimedia Commons)", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Hand_made_leather_squid_jigs.jpg" },
  { id: 'shad', attribution: "George Chernilevsky, Public domain (Wikimedia Commons)", license: "Public domain", url: "https://commons.wikimedia.org/wiki/File:Twister_2008_G01.jpg" },
  { id: 'crank', attribution: "Danndorfer1914, CC0 (Wikimedia Commons)", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Ein_Wobbler_aus_Gummi.jpg" },
  { id: 'worm', attribution: "(c) Jonas V., some rights reserved (CC BY)", license: "cc-by", url: "https://www.inaturalist.org/observations/343538099" },
  { id: 'americain', attribution: "(c) Marilynne Box, some rights reserved (CC BY)", license: "cc-by", url: "https://www.inaturalist.org/observations/52487605" },
  { id: 'mourron', attribution: "(c) Jamie O'Neill, some rights reserved (CC BY)", license: "cc-by", url: "https://www.inaturalist.org/observations/145913261" },
  { id: 'spoon', attribution: "Hubert Derus, CC BY 2.5 (Wikimedia Commons)", license: "CC BY 2.5", url: "https://commons.wikimedia.org/wiki/File:Little_Cleo_lure_P5300030.jpg" },
  { id: 'maggot', attribution: "Cory Doctorow, CC BY-SA 2.0 (Wikimedia Commons)", license: "CC BY-SA 2.0", url: "https://commons.wikimedia.org/wiki/File:Maggots,_London_Zoo,_London.jpg" },
  { id: 'corn', attribution: "HitroMilanese, CC BY-SA 3.0 (Wikimedia Commons)", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Sweet_Corns.jpg" },
  { id: 'boilie', attribution: "Epop, Public domain (Wikimedia Commons)", license: "Public domain", url: "https://commons.wikimedia.org/wiki/File:Bouillettes_pour_carpes.JPG" },
  { id: 'fly', attribution: "MichaelMaggs, CC BY-SA 3.0 (Wikimedia Commons)", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Durham_Ranger_salmon_fly.jpg" },
];
