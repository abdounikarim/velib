// The bike-share cities the app can show, all run by JCDecaux (Cyclocity)
// with an open GBFS feed. Shared by the app (src/app/city.ts), the Vercel
// functions (api/) and Vite's development server.
// Lyon reads the Métropole de Lyon's own copy of its feed; the others read
// JCDecaux's (api.cyclocity.fr). Checked on 2026-12-06.

/** The city shown when none was chosen. */
export const DEFAULT_CITY = 'lyon'

/** @type {import('./cities.config').City[]} */
export const CITIES = [
  {
    id: 'lyon',
    name: 'Lyon',
    system: "Vélo'v",
    country: 'fr',
    center: [45.7621258, 4.8576067],
    feed: 'https://download.data.grandlyon.com/files/rdata/jcd_jcdecaux.jcdvelov',
    viewbox: '4.68,45.92,5.08,45.55',
    credit: {
      label: "Vélo'v, Métropole de Lyon",
      url: 'https://transport.data.gouv.fr/datasets/stations-velov-de-la-metropole-de-lyon-disponibilites-temps-reel',
    },
  },
  {
    id: 'amiens',
    name: 'Amiens',
    system: 'Velam',
    country: 'fr',
    center: [49.8941, 2.2958],
    feed: 'https://api.cyclocity.fr/contracts/amiens/gbfs/v2',
    credit: {
      label: 'Velam, JCDecaux',
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
  {
    id: 'besancon',
    name: 'Besançon',
    system: 'Ginko VéloCité',
    country: 'fr',
    center: [47.2378, 6.0241],
    feed: 'https://api.cyclocity.fr/contracts/besancon/gbfs/v2',
    credit: {
      label: 'Ginko VéloCité, JCDecaux',
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
  {
    id: 'bruxelles',
    name: 'Bruxelles',
    system: 'Villo!',
    country: 'be',
    center: [50.8467, 4.3525],
    feed: 'https://api.cyclocity.fr/contracts/bruxelles/gbfs/v2',
    credit: {
      label: 'Villo!, JCDecaux',
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
  {
    id: 'dublin',
    name: 'Dublin',
    system: 'dublinbikes',
    country: 'ie',
    center: [53.3498, -6.2603],
    feed: 'https://api.cyclocity.fr/contracts/dublin/gbfs/v2',
    credit: {
      label: 'dublinbikes, JCDecaux',
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
  {
    id: 'lillestrom',
    name: 'Lillestrøm',
    system: 'Bysykkel',
    country: 'no',
    center: [59.956, 11.0492],
    feed: 'https://api.cyclocity.fr/contracts/lillestrom/gbfs/v2',
    credit: {
      label: 'Bysykkel, JCDecaux',
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
  {
    id: 'ljubljana',
    name: 'Ljubljana',
    system: 'BicikeLJ',
    country: 'si',
    center: [46.0569, 14.5058],
    feed: 'https://api.cyclocity.fr/contracts/ljubljana/gbfs/v2',
    credit: {
      label: 'BicikeLJ, JCDecaux',
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
  {
    id: 'lund',
    name: 'Lund',
    system: 'Lundahoj',
    country: 'se',
    center: [55.7047, 13.191],
    feed: 'https://api.cyclocity.fr/contracts/lund/gbfs/v2',
    credit: {
      label: 'Lundahoj, JCDecaux',
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
  {
    id: 'luxembourg',
    name: 'Luxembourg',
    system: "vel'OH!",
    country: 'lu',
    center: [49.6116, 6.1319],
    feed: 'https://api.cyclocity.fr/contracts/luxembourg/gbfs/v2',
    credit: {
      label: "vel'OH!, JCDecaux",
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
  {
    id: 'maribor',
    name: 'Maribor',
    system: 'MBajk',
    country: 'si',
    center: [46.5547, 15.6459],
    feed: 'https://api.cyclocity.fr/contracts/maribor/gbfs/v2',
    credit: {
      label: 'MBajk, JCDecaux',
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
  {
    id: 'mulhouse',
    name: 'Mulhouse',
    system: 'Compte Mobilité',
    country: 'fr',
    center: [47.7508, 7.3359],
    feed: 'https://api.cyclocity.fr/contracts/mulhouse/gbfs/v2',
    credit: {
      label: 'Compte Mobilité, JCDecaux',
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
  {
    id: 'namur',
    name: 'Namur',
    system: 'Li Bia Velo',
    country: 'be',
    center: [50.4674, 4.872],
    feed: 'https://api.cyclocity.fr/contracts/namur/gbfs/v2',
    credit: {
      label: 'Li Bia Velo, JCDecaux',
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
  {
    id: 'nancy',
    name: 'Nancy',
    system: "vélOstan'lib",
    country: 'fr',
    center: [48.6921, 6.1844],
    feed: 'https://api.cyclocity.fr/contracts/nancy/gbfs/v2',
    credit: {
      label: "vélOstan'lib, JCDecaux",
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
  {
    id: 'nantes',
    name: 'Nantes',
    system: 'Naolib',
    country: 'fr',
    center: [47.2184, -1.5536],
    feed: 'https://api.cyclocity.fr/contracts/nantes/gbfs/v2',
    credit: {
      label: 'Naolib, JCDecaux',
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
  {
    id: 'seville',
    name: 'Séville',
    system: 'Sevici',
    country: 'es',
    center: [37.3891, -5.9845],
    feed: 'https://api.cyclocity.fr/contracts/seville/gbfs/v2',
    credit: {
      label: 'Sevici, JCDecaux',
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
  {
    id: 'toulouse',
    name: 'Toulouse',
    system: 'vélôToulouse',
    country: 'fr',
    center: [43.6047, 1.4442],
    feed: 'https://api.cyclocity.fr/contracts/toulouse/gbfs/v2',
    credit: {
      label: 'vélôToulouse, JCDecaux',
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
  {
    id: 'toyama',
    name: 'Toyama',
    system: 'CyclOcity',
    country: 'jp',
    center: [36.6953, 137.2113],
    feed: 'https://api.cyclocity.fr/contracts/toyama/gbfs/v2',
    credit: {
      label: 'CyclOcity, JCDecaux',
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
  {
    id: 'valence',
    name: 'Valence (Espagne)',
    system: 'Valenbisi',
    country: 'es',
    center: [39.4699, -0.3763],
    feed: 'https://api.cyclocity.fr/contracts/valence/gbfs/v2',
    credit: {
      label: 'Valenbisi, JCDecaux',
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
  {
    id: 'vilnius',
    name: 'Vilnius',
    system: 'Cyclocity',
    country: 'lt',
    center: [54.6872, 25.2797],
    feed: 'https://api.cyclocity.fr/contracts/vilnius/gbfs/v2',
    credit: {
      label: 'Cyclocity, JCDecaux',
      url: 'https://www.data.gouv.fr/datasets/disponibilite-en-temps-reel-des-stations-vls-jcdecaux/',
    },
  },
]

/** The city with this id, or the default one. */
export function findCity(id) {
  return CITIES.find((city) => city.id === id) ?? CITIES.find((city) => city.id === DEFAULT_CITY)
}
