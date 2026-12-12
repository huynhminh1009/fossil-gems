import { describe, expect, it } from 'vitest';
import { makeVisit, newProgress, revealTile, salePrice, scoreCut, SITES, unlockSite, VISIT_ENERGY } from './logic.js';

describe('dig sites', () => {
  it.each(SITES)('buries only local finds and includes every specimen at $name', (site) => {
    const visit = makeVisit(site, () => 0.5);
    const expected = [
      ...site.fossils.flatMap(({ id }) => [id, id]),
      ...site.stones.flatMap(({ id }) => [id, id, id]),
    ];
    expect(visit.tiles).toHaveLength(16);
    expect(visit.tiles.filter(Boolean).sort()).toEqual(expected.sort());
    expect(visit.energy).toBe(VISIT_ENERGY);
  });

  it('collects unique fossils and rough stones and charges only once per tile', () => {
    const progress = newProgress();
    const visit = progress.visits.amber;
    visit.tiles = ['shell', 'shell', 'citrine', ...Array(13).fill(null)];
    expect(revealTile(progress, 0)).toBe('shell');
    expect(revealTile(progress, 0)).toBeUndefined();
    expect(revealTile(progress, 1)).toBe('shell');
    expect(revealTile(progress, 2)).toBe('citrine');
    expect(progress.fossils).toEqual(['shell']);
    expect(progress.rough).toEqual(['citrine']);
    for (let index = 3; index < VISIT_ENERGY; index++) revealTile(progress, index);
    expect(visit.energy).toBe(0);
    expect(revealTile(progress, VISIT_ENERGY)).toBeUndefined();
  });

  it('charges each site cost exactly once and rejects unaffordable unlocks', () => {
    const progress = newProgress();
    for (const site of SITES.slice(1)) {
      progress.coins = site.cost - 1;
      expect(unlockSite(progress, site.id)).toBe(false);
      progress.coins++;
      expect(unlockSite(progress, site.id)).toBe(true);
      expect(progress.coins).toBe(0);
      expect(progress.unlocked).toContain(site.id);
      expect(unlockSite(progress, site.id)).toBe(false);
    }
  });
});

describe('cutting', () => {
  it('scores alignment and pays more for better cuts', () => {
    const gem = SITES[0].stones[1];
    expect(scoreCut(0.5, 0.5)).toBe(100);
    expect(scoreCut(0.66, 0.5)).toBe(50);
    expect(scoreCut(0.95, 0.5)).toBe(0);
    expect([0, 50, 100].map((quality) => salePrice(gem, quality))).toEqual([14, 27, 40]);
    expect(salePrice(gem, 160)).toBe(40);
  });
});
