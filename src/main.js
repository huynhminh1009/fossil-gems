import './style.css';
import { fossilIcon, siteIcon } from './art.js';
import { GameBoard, startBoard } from './board.js';
import { FOSSILS, STONES, SITES, SITE_BY_ID, VISIT_ENERGY, makeVisit, newProgress, revealTile, scoreCut, salePrice, unlockSite } from './logic.js';

const SAVE_KEY = 'fossil-and-facet:v1';
const TABS = { dig: 'Dig site', museum: 'Museum', cut: 'Cutting workshop' };
const TARGETS = [0.52, 0.67, 0.36];
const screen = document.querySelector('#screen');
const intro = document.querySelector('#intro');
const details = document.querySelector('#details');
const notice = document.querySelector('#notice');
const stage = document.querySelector('#stage');
const tabs = document.querySelector('.tabs');
const progress = load();
let tab = 'dig';
let selected = progress.draft?.index ?? 0;
let scores = progress.draft?.scores ?? [];
let cutStart = performance.now();
let marker = 0;

const scene = new GameBoard(() => ({
  tab, site: SITE_BY_ID[progress.site], visit: progress.visits[progress.site],
  stone: STONES[progress.rough[selected]], cuts: scores.length,
}), dig, cut);

render();
startBoard(scene);
requestAnimationFrame(animate);

function load() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY)) ?? newProgress();
  } catch {
    return newProgress();
  }
}

function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    notice.textContent = 'Saving is unavailable in this browser.';
  }
}

function show(next) {
  if (next !== tab && next === 'cut') restartMarker();
  tab = next;
  notice.textContent = '';
  render();
}

function heading(kicker, title, hint) {
  return `<p class="eyebrow">${kicker}</p><h2>${title}</h2><p class="hint">${hint}</p>`;
}

function render() {
  const site = SITE_BY_ID[progress.site];
  const visit = progress.visits[site.id];
  screen.dataset.tab = tab;
  screen.setAttribute('aria-label', TABS[tab]);
  stage.hidden = tab === 'museum';
  document.querySelector('#coins').textContent = progress.coins;
  document.querySelector('#energy').textContent = `${visit.energy}/${VISIT_ENERGY}`;
  for (const button of tabs.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', button.dataset.tab === tab);
  }

  if (tab === 'dig') {
    intro.innerHTML = heading(`Expedition ${SITES.indexOf(site) + 1} / ${SITES.length}`, site.name, 'Tap or drag across the sand to uncover buried finds.');
    details.innerHTML = `<div class="actions">
      <button class="action primary" data-action="visit" ${visit.energy ? 'disabled' : ''}>New expedition</button>
      <button class="action" data-action="tab" data-value="museum">Site map</button>
      </div>`;
  } else if (tab === 'museum') {
    const count = progress.fossils.length;
    const total = SITES.reduce((sum, site) => sum + site.fossils.length, 0);
    const found = site.fossils.filter(({ id }) => progress.fossils.includes(id)).length;
    intro.innerHTML = heading('Collections', 'Fossil Museum', `${count} of ${total} specimens discovered · Fossils arrive here automatically.`);
    details.innerHTML = `<section class="exhibit" aria-label="${site.name} fossil set">
      <h3>${site.name} set · ${found}/${site.fossils.length}</h3>
      <div class="pedestals">${site.fossils.map((item) => {
        const has = progress.fossils.includes(item.id);
        return `<div class="pedestal">${fossilIcon(item, has)}<span>${has ? item.name : 'Not yet found'}</span></div>`;
      }).join('')}</div></section>
      <section class="map"><h3>Expedition map</h3>
      <div class="sites">${SITES.map((entry) => {
        const locked = !progress.unlocked.includes(entry.id);
        const current = entry.id === site.id;
        return `<button class="site-card ${locked ? '' : 'open'} ${current ? 'current' : ''}"
          data-action="site" data-value="${entry.id}" title="${entry.description}">
          ${siteIcon(entry, locked)}<strong>${entry.name}</strong>
          <small>${locked ? `Unlock · ${entry.cost} coins` : current ? '✓ Current site' : '✓ Visit site'}</small>
        </button>`;
      }).join('')}</div></section>`;
  } else {
    renderCut();
  }
  scene.scale?.updateBounds();
  scene.paint();
}

function renderCut() {
  const stone = STONES[progress.rough[selected]];
  const finished = scores.length === TARGETS.length;
  const quality = cutQuality();
  const target = TARGETS[scores.length] ?? TARGETS.at(-1);
  const price = stone ? salePrice(stone, quality) : 0;
  const hint = stone
    ? `<strong class="readout">Quality: ${scores.length ? quality + '%' : '—'}</strong> · Price: ${scores.length ? price + ' coins' : '—'}`
    : 'Dig up a rough stone to use the wheel.';
  intro.innerHTML = heading('Lapidary workshop', stone?.name ?? 'Cutting Wheel', hint) +
    (stone ? `<div class="timing" aria-label="Timing bar"><span class="perfect" style="left:${target * 100}%">Perfect</span><i id="marker"></i></div>` : '');
  if (stone && !finished && !notice.textContent) notice.textContent = 'Cut when the marker crosses the green zone.';
  const stock = [...new Set(progress.rough)];
  details.innerHTML = stone
    ? `<div class="actions">
        <button class="action primary" data-action="cut" ${finished ? 'disabled' : ''}>
          ${finished ? 'Cut complete' : `Cut facet ${scores.length + 1} / ${TARGETS.length}`}
        </button>
        <button class="action sell" data-action="sell" ${finished ? '' : 'disabled'}>Sell${finished ? ` · ${price} coins` : ''}</button>
      </div>
      <div class="inventory" aria-label="Rough stones">${stock.map((id) => `<button class="stone" data-action="stone"
        data-value="${id}" aria-pressed="${stone.id === id}" ${scores.length && stone.id !== id ? 'disabled' : ''}>
        <span aria-hidden="true" style="--stone:#${STONES[id].color.toString(16).padStart(6, '0')}">◆</span>
        ${STONES[id].name} ×${progress.rough.filter((item) => item === id).length}
      </button>`).join('')}</div>`
    : '<div class="actions"><button class="action primary" data-action="tab" data-value="dig">Back to the dig site</button></div>';
}

function dig(index) {
  const id = revealTile(progress, index);
  if (id === undefined) return false;
  const item = FOSSILS[id] ?? STONES[id];
  const message = item ? `Found ${item.name}! ${FOSSILS[id] ? 'Catalogued in the museum.' : 'Take it to the cutting wheel.'}` : 'Nothing buried here.';
  const done = progress.visits[progress.site].energy === 0;
  notice.textContent = done ? `${message} Start a new expedition to refill energy.` : message;
  save();
  render();
  return true;
}

function cut() {
  if (!progress.rough[selected] || scores.length >= TARGETS.length) return;
  const score = scoreCut(marker, TARGETS[scores.length]);
  scores.push(score);
  progress.draft = { index: selected, scores };
  if (scores.length < TARGETS.length) restartMarker();
  notice.textContent = scores.length === TARGETS.length
    ? 'Ready to sell! The quality of all three cuts sets the price.'
    : `Facet scored ${score}%. Cut when the marker crosses the green zone.`;
  save();
  render();
}

function sell() {
  if (scores.length !== TARGETS.length) return;
  const stone = STONES[progress.rough[selected]];
  const price = salePrice(stone, cutQuality());
  progress.coins += price;
  progress.rough.splice(selected, 1);
  selected = 0;
  scores = [];
  delete progress.draft;
  restartMarker();
  notice.textContent = `Sold ${stone.name} for ${price} coins. Unlock new dig sites on the museum map.`;
  save();
  render();
}

function goToSite(id) {
  const site = SITE_BY_ID[id];
  if (!progress.unlocked.includes(id) && !unlockSite(progress, id)) {
    notice.textContent = `Earn ${site.cost - progress.coins} more coins to unlock ${site.name}.`;
    return;
  }
  progress.site = id;
  progress.visits[id] ??= makeVisit(site);
  show('dig');
  save();
}

function cutQuality() {
  return scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0;
}

function restartMarker() {
  cutStart = performance.now();
  marker = 0;
}

function animate(now) {
  if (tab === 'cut' && scores.length < TARGETS.length) {
    const phase = ((now - cutStart) / (1280 - scores.length * 180)) % 2;
    marker = phase <= 1 ? phase : 2 - phase;
  }
  const cursor = document.querySelector('#marker');
  if (cursor) cursor.style.left = `${marker * 100}%`;
  requestAnimationFrame(animate);
}

tabs.addEventListener('click', (event) => {
  const button = event.target.closest('[data-tab]');
  if (button) show(button.dataset.tab);
});

details.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { action, value } = button.dataset;
  if (action === 'tab') show(value);
  if (action === 'site') goToSite(value);
  if (action === 'cut') cut();
  if (action === 'sell') sell();
  if (action === 'stone' && !scores.length) {
    selected = progress.rough.indexOf(value);
    restartMarker();
    notice.textContent = 'Cut when the marker crosses the green zone.';
    render();
  }
  if (action === 'visit' && !progress.visits[progress.site].energy) {
    progress.visits[progress.site] = makeVisit(SITE_BY_ID[progress.site]);
    notice.textContent = 'Energy restored. Start brushing!';
    save();
    render();
  }
});
