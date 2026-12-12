import Phaser from 'phaser';
import { FOSSILS, STONES } from './logic.js';

const W = 360;
const H = 374;
const TILE = 82;
const GAP = 5;
const GRID_X = 8.5;
const GRID_Y = 30;
const gemPoints = [[-.73, -.48], [-.25, -.84], [.38, -.77], [.78, -.32], [.65, .39], [.11, .71], [-.5, .58], [-.86, .08]];

function polygon(g, color, points, alpha = 1) {
  g.fillStyle(color, alpha).fillPoints(points.map(([x, y]) => ({ x, y })), true);
}

function line(g, color, size, points, alpha = 1) {
  g.lineStyle(size, color, alpha).strokePoints(points.map(([x, y]) => ({ x, y })));
}

function gem(g, x, y, r, color, cut = false) {
  const transform = ([a, b]) => [x + a * r, y + b * r];
  const points = gemPoints.map(transform);
  polygon(g, color, points);
  for (let i = 0; i < points.length; i++) {
    polygon(g, i % 3 === 0 ? 0xffffff : 0x281944,
      [points[i], points[(i + 1) % points.length], transform(cut ? [i < 4 ? 0.08 : -0.22, 0] : [-0.25, -0.13])],
      [0.46, 0.22, 0.38, 0.18][i % 4]);
  }
  line(g, cut ? 0xfffbe7 : 0xffffff, cut ? 2 : 1, [...points, points[0]], 0.6);
}

function fossil(g, x, y, item, id) {
  g.fillStyle(item.color);
  if (id === 'ammonite') {
    g.fillCircle(x, y, 22);
    const spiral = Array.from({ length: 56 }, (_, i) => {
      const a = i * 0.17;
      return [x + Math.cos(a) * i / 2.9, y + Math.sin(a) * i / 2.9];
    });
    line(g, 0x98633d, 2, spiral);
  } else if (id === 'trilobite') {
    g.fillEllipse(x, y, 26, 47);
    for (let i = -2; i <= 2; i++) line(g, 0x98633d, 2, [[x - 11, y + i * 7], [x, y + i * 7 + 2], [x + 11, y + i * 7]]);
    line(g, 0x98633d, 2, [[x, y - 19], [x, y + 19]]);
  } else if (id === 'fern-leaf') {
    line(g, item.color, 3, [[x - 21, y + 20], [x + 1, y], [x + 19, y - 22]]);
    for (let i = -2; i <= 2; i++) {
      g.fillEllipse(x + i * 6 - 5, y - i * 7 - 5, 18, 6);
      g.fillEllipse(x + i * 6 + 6, y - i * 7 + 5, 15, 6);
    }
  } else if (id === 'shell') {
    g.fillEllipse(x, y - 5, 42, 30);
    polygon(g, item.color, [[x - 19,y - 3],[x + 19,y - 3],[x,y + 21]]);
    for (let i = -2; i <= 2; i++) line(g, 0x98633d, 1.5, [[x, y + 17], [x + i * 7, y - 15]]);
  } else if (id === 'fish') {
    g.fillEllipse(x + 6, y, 33, 19);
    polygon(g, item.color, [[x - 7,y],[x - 24,y - 13],[x - 24,y + 13]]);
    g.fillStyle(0x6b584a).fillCircle(x + 15,y - 2,2);
    line(g, 0x6b584a, 2, [[x - 12,y],[x + 10,y]]);
  } else if (id === 'print') {
    g.fillEllipse(x, y + 7, 23, 26);
    for (let i = -1; i <= 1; i++) g.fillEllipse(x + i * 13, y - 10 - (i === 0 ? 5 : 0), 9, 15);
  } else if (id === 'tooth') {
    polygon(g, item.color, [[x - 18,y - 15],[x + 18,y - 18],[x + 9,y + 4],[x - 6,y + 23],[x - 8,y + 4]]);
  } else if (id === 'jaw') {
    polygon(g, item.color, [[x - 22,y + 12],[x + 6,y + 5],[x + 18,y - 16],[x + 23,y - 9],[x + 17,y + 8],[x + 1,y + 21]]);
    for (let i = 0; i < 4; i++) g.fillTriangle(x - 12 + i * 6,y + 11 - i * 3,x - 9 + i * 6,y + 11 - i * 3,x - 10 + i * 6,y + 3 - i * 3);
  } else {
    gem(g, x, y, 27, item.color);
    g.fillStyle(0x6b442e).fillEllipse(x, y, 8, 19);
    for (let i = -1; i <= 1; i++) line(g, 0x6b442e, 2, [[x - 10, y + i * 8 - 4], [x, y + i * 6], [x + 10, y + i * 8 - 4]]);
  }
}

function brush(g, x, y, scale) {
  g.setAlpha(1);
  const p = (points) => points.map(([a,b]) => [x + a * scale, y + b * scale]);
  polygon(g, 0x794323, p([[0, 7], [16, -17], [40, -35], [45, -28], [23, -10], [11, 12]]));
  line(g, 0xd99855, 3 * scale, p([[8,7],[20,-12],[40,-30]]));
  polygon(g, 0x9c9da1, p([[1,4],[14,13],[11,20],[-5,11]]));
  polygon(g, 0xf0d394, p([[-5,11],[11,20],[3,34],[-16,23]]));
  for (let i = 0; i < 5; i++) line(g, 0xb78b5e, scale, p([[-5 + i * 4,12 + i * 2],[-14 + i * 4,23 + i * 2]]));
}

function digBackdrop(g, site) {
  const sky = { amber: 0x9bd8ef, fern: 0xaad3b9, moon: 0xc2c7ec }[site.id];
  const ridge = {
    amber: [[0,28],[29,17],[64,18],[92,27],[133,20],[150,6],[174,5],[185,20],[222,27],[244,16],[258,14],[275,23],[311,20],[360,27]],
    fern: [[0,19],[19,4],[36,20],[60,9],[87,24],[112,23],[136,12],[149,19],[163,6],[209,27],[231,12],[259,26],[289,10],[311,25],[341,4],[360,18]],
    moon: [[0,26],[31,9],[55,23],[81,3],[111,17],[129,28],[153,21],[184,1],[201,4],[238,26],[261,20],[278,8],[310,25],[338,11],[360,18]],
  }[site.id];
  g.fillStyle(sky).fillRect(0, 0, W, H);
  g.fillStyle(0xffeed0, 0.8).fillCircle(286, 5, 13);
  polygon(g, site.light, [...ridge,[360,38],[0,38]]);
  polygon(g, site.soil, [[0,29],[50,23],[96,26],[138,28],[181,22],[236,27],[279,24],[308,23],[360,31],[360,H],[0,H]]);
  polygon(g, 0xffe5aa, [[18,29],[34,12],[52,29]]);
  polygon(g, 0xaa6643, [[34,12],[44,29],[27,29]]);
  brush(g, 321, 16, 0.41);
}

function drawGrid(g, site, visit) {
  digBackdrop(g, site);
  for (let i = 0; i < visit.tiles.length; i++) {
    const x = GRID_X + (i % 4) * (TILE + GAP);
    const y = GRID_Y + Math.floor(i / 4) * (TILE + GAP);
    const open = visit.revealed.includes(i);
    const id = open ? visit.tiles[i] : null;
    g.fillStyle(site.dark).fillRoundedRect(x - 1, y, TILE + 2, TILE + 2, 11);
    g.fillStyle(open ? site.dark : site.soil).fillRoundedRect(x, y, TILE, TILE, 10);
    if (!open) {
      g.fillStyle(site.light).fillRoundedRect(x + 1, y + 1, TILE - 3, TILE - 7, 9);
      g.lineStyle(1, 0xffe4a2, 0.46).strokeRoundedRect(x + 2, y + 2, TILE - 6, TILE - 9, 8);
    }
    for (let p = 0; p < 16; p++) {
      const a = (i * 31 + p * 53) % 67 + 7;
      const b = (i * 37 + p * 29) % 67 + 7;
      g.fillStyle(open ? site.light : site.dark, p % 3 === 0 ? 0.37 : 0.16)
        .fillEllipse(x + a, y + b, p % 4 + 2, p % 3 + 2);
    }
    if (!open && i % 3 !== 1) {
      const px = x + 14 + i % 4 * 11;
      const py = y + 14 + i % 3 * 16;
      polygon(g, 0x966e57, [[px - 5,py + 4],[px - 8,py],[px - 1,py - 7],[px + 6,py - 6],[px + 11,py + 1],[px + 5,py + 6]]);
      polygon(g, 0xc2a287, [[px - 8,py],[px - 1,py - 7],[px + 6,py - 6],[px + 3,py + 2]]);
    }
    if (STONES[id]) gem(g, x + TILE / 2, y + TILE / 2 + 2, 31, STONES[id].color);
    if (FOSSILS[id]) fossil(g, x + TILE / 2, y + TILE / 2, FOSSILS[id], id);
  }
}

function drawWheel(g, stone, cuts, spin) {
  g.fillStyle(0x51312c).fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 45) {
    g.fillStyle(x % 2 ? 0x744333 : 0x62392d).fillRect(x + 1, 0, 43, H);
    g.fillStyle(0xa36d48, 0.24).fillRoundedRect(x + 4, 11 + x % 17, 2, 113, 1);
  }
  g.fillStyle(0x372323).fillRect(0, 76, W, 12).fillRect(0, 149, W, 11);
  g.fillStyle(0x9d5e37).fillRect(0, 76, W, 4).fillRect(0, 149, W, 4);
  for (let i = 0; i < 4; i++) {
    const x = 290 + i * 15;
    g.fillStyle(0x98909a).fillRoundedRect(x + 2, 40, 4, 26, 2);
    g.fillStyle(0xb97843).fillRoundedRect(x, 20, 8, 26, 4);
  }
  g.fillStyle(0xf3b960, 0.12).fillCircle(49, 65, 51);
  g.fillStyle(0x402928).fillRoundedRect(29, 34, 37, 57, 6);
  g.fillStyle(0xf6a741).fillRoundedRect(35, 41, 25, 43, 5);
  g.fillStyle(0xffd881).fillRoundedRect(40, 46, 15, 32, 4);
  polygon(g, 0x8d6644, [[23,41],[73,41],[58,26],[40,26]]);
  g.fillStyle(0x533226).fillRoundedRect(19, 258, 322, 98, 20);
  g.fillStyle(0xaf6d3d).fillRoundedRect(28, 263, 304, 74, 13);
  g.fillStyle(0x76442d).fillRoundedRect(45, 317, 270, 23, 5);
  g.fillStyle(0x5b4859).fillEllipse(180, 275, 284, 106);
  g.fillStyle(0x88778b).fillEllipse(180, 255, 284, 106);
  g.fillStyle(0xbca8b3).fillEllipse(180, 244, 284, 97);
  g.fillStyle(0x8e7b8c).fillEllipse(180, 244, 265, 83);
  for (let i = 0; i < 4; i++) {
    g.lineStyle(2, 0xe5d8d8, 0.45).strokeEllipse(180, 244, 252 - i * 35, 78 - i * 12);
  }
  g.fillStyle(0xd4c2cd, 0.75).fillEllipse(180 + Math.cos(spin) * 115, 244 + Math.sin(spin) * 35, 22, 6);
  g.fillStyle(0x3a273d, 0.67).fillEllipse(180, 239, 134, 35);
  gem(g, 180, 169, 100, stone?.color ?? 0x94729a, cuts === 3);
  const guides = [
    [[114, 153], [244, 153]],
    [[118, 193], [233, 193]],
    [[159, 99], [205, 222]],
  ];
  for (let i = 0; i < guides.length; i++) {
    const [[a,b],[c,d]] = guides[i];
    for (let j = 0; j < 10; j++) {
      const start = j / 10;
      const end = start + 0.065;
      if (i < cuts) line(g, 0xffffff, 2, [[a + (c - a) * start, b + (d - b) * start], [a + (c - a) * end, b + (d - b) * end]], 0.65);
      if (i === cuts && stone) line(g, 0xfff6c9, 2.6, [[a + (c - a) * start, b + (d - b) * start], [a + (c - a) * end, b + (d - b) * end]], 0.9);
    }
  }
}

export class GameBoard extends Phaser.Scene {
  constructor(model, onDig, onCut) {
    super('board');
    this.model = model;
    this.onDig = onDig;
    this.onCut = onCut;
    this.dust = [];
  }

  create() {
    this.board = this.add.graphics();
    this.effects = this.add.graphics();
    this.input.on('pointerdown', (pointer) => {
      if (this.model().tab === 'cut') this.onCut();
      else this.tryDig(pointer);
    });
    this.input.on('pointermove', (pointer) => {
      if (pointer.isDown) this.tryDig(pointer);
    });
    this.paint();
  }

  tryDig(pointer) {
    const { tab, site } = this.model();
    if (tab !== 'dig') return;
    const gx = pointer.x - GRID_X;
    const gy = pointer.y - GRID_Y;
    if (gx < 0 || gy < 0 || gx >= (TILE + GAP) * 4 - GAP || gy >= (TILE + GAP) * 4 - GAP ||
        gx % (TILE + GAP) >= TILE || gy % (TILE + GAP) >= TILE) return;
    if (this.onDig(Math.floor(gy / (TILE + GAP)) * 4 + Math.floor(gx / (TILE + GAP)))) {
      this.dust.push({ x: pointer.x, y: pointer.y, at: this.time.now, color: site.light });
    }
  }

  paint() {
    if (!this.board) return;
    const { tab, site, visit, stone, cuts } = this.model();
    this.board.clear();
    this.effects.clear();
    if (tab === 'dig') drawGrid(this.board, site, visit);
    if (tab === 'cut') drawWheel(this.board, stone, cuts, this.time.now / 165);
  }

  update(time) {
    const { tab } = this.model();
    if (tab === 'cut') {
      this.paint();
      return;
    }
    if (tab !== 'dig') {
      this.dust.length = 0;
      return;
    }
    this.effects.clear();
    this.dust = this.dust.filter(({at}) => time - at < 360);
    for (const {x,y,at,color} of this.dust) {
      const t = Math.max(0, (time - at) / 360);
      for (let i = 0; i < 14; i++) {
        const a = 2.4 * i;
        this.effects.fillStyle(color, (1 - t) * 0.93)
          .fillCircle(x + Math.cos(a) * t * (18 + i * 3), y + Math.sin(a) * t * (18 + i * 3), 1.8 + i % 4);
      }
    }
    const pointer = this.input.activePointer;
    if (pointer.isDown && pointer.x >= GRID_X && pointer.x < W - GRID_X && pointer.y >= GRID_Y && pointer.y < H) {
      brush(this.effects, pointer.x, pointer.y - 14, 0.86);
    }
  }
}

export function startBoard(scene) {
  return new Phaser.Game({
    type: Phaser.CANVAS,
    parent: 'stage',
    width: W,
    height: H,
    transparent: true,
    scene: [scene],
    input: { touch: { capture: true } },
  });
}
