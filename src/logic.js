export const SITES = [
  {
    id: 'amber', name: 'Amber Dunes', cost: 0, color: '#e7ba79',
    description: 'Wind-carved ridges hide fossils from an ancient sea.',
    soil: 0xa66b42, light: 0xd29b60, dark: 0x543824,
    fossils: [
      { id: 'ammonite', name: 'Ammonite', color: 0xf6d398 },
      { id: 'trilobite', name: 'Trilobite', color: 0xe3a577 },
      { id: 'shell', name: 'Fan Shell', color: 0xf2d5a5 },
    ],
    stones: [
      { id: 'citrine', name: 'Citrine', value: 24, color: 0xffc667 },
      { id: 'garnet', name: 'Garnet', value: 32, color: 0xff786d },
    ],
  },
  {
    id: 'fern', name: 'Fern Hollow', cost: 65, color: '#a8c998',
    description: 'Below the vines lie traces of a prehistoric forest.',
    soil: 0x667944, light: 0x91a75e, dark: 0x334433,
    fossils: [
      { id: 'fern-leaf', name: 'Fern Frond', color: 0xbad18e },
      { id: 'amber-insect', name: 'Amber Insect', color: 0xf6b85e },
      { id: 'jaw', name: 'Fossil Jaw', color: 0xe5d1a7 },
    ],
    stones: [
      { id: 'peridot', name: 'Peridot', value: 43, color: 0xb6e787 },
      { id: 'jade', name: 'Jade', value: 54, color: 0x6ed9ac },
    ],
  },
  {
    id: 'moon', name: 'Moonstone Bluffs', cost: 160, color: '#c3b6e6',
    description: 'Pale cliffs keep a record of strange creatures and colder days.',
    soil: 0x676786, light: 0x9e97bc, dark: 0x373548,
    fossils: [
      { id: 'tooth', name: 'Ancient Tooth', color: 0xe9d8ca },
      { id: 'fish', name: 'Ghost Fish', color: 0xb7d4e6 },
      { id: 'print', name: 'Track Fossil', color: 0xc9b5e9 },
    ],
    stones: [
      { id: 'iolite', name: 'Iolite', value: 70, color: 0xa3a1ff },
      { id: 'moonstone', name: 'Moonstone', value: 86, color: 0xbbdef4 },
    ],
  },
];

export const SITE_BY_ID = Object.fromEntries(SITES.map((site) => [site.id, site]));
export const STONES = Object.fromEntries(SITES.flatMap((site) => site.stones).map((stone) => [stone.id, stone]));
export const FOSSILS = Object.fromEntries(SITES.flatMap((site) => site.fossils).map((fossil) => [fossil.id, fossil]));
export const VISIT_ENERGY = 8;

export function makeVisit(site, random = Math.random) {
  const tiles = [
    ...site.fossils.flatMap(({ id }) => [id, id]),
    ...site.stones.flatMap(({ id }) => [id, id, id]),
    null, null, null, null,
  ];
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  return { tiles, revealed: [], energy: VISIT_ENERGY };
}

export function newProgress() {
  return {
    coins: 0, unlocked: [SITES[0].id], site: SITES[0].id,
    fossils: [], rough: [], visits: { [SITES[0].id]: makeVisit(SITES[0]) },
  };
}

export function unlockSite(progress, id) {
  const site = SITE_BY_ID[id];
  if (!site || progress.unlocked.includes(id) || progress.coins < site.cost) return false;
  progress.coins -= site.cost;
  progress.unlocked.push(id);
  return true;
}

export function revealTile(progress, index) {
  const visit = progress.visits[progress.site];
  if (!Number.isInteger(index) || index < 0 || index >= visit.tiles.length ||
      visit.energy <= 0 || visit.revealed.includes(index)) return undefined;
  visit.energy--;
  visit.revealed.push(index);
  const id = visit.tiles[index];
  if (FOSSILS[id] && !progress.fossils.includes(id)) progress.fossils.push(id);
  if (STONES[id]) progress.rough.push(id);
  return id;
}

export function scoreCut(marker, target) {
  return Math.round(100 * Math.max(0, 1 - Math.abs(marker - target) / 0.32));
}

export function salePrice(stone, quality) {
  const clamped = Math.max(0, Math.min(100, quality));
  return Math.round(stone.value * (0.45 + 0.8 * clamped / 100));
}
