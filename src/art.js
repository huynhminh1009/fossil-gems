const color = (value) => '#' + value.toString(16).padStart(6, '0');

const fossilShapes = {
  ammonite: '<circle cx="30" cy="26" r="19"/><path d="M43 27c0-10-14-16-21-8-9 11 3 23 12 16 7-5 3-14-3-13-5 0-6 7-2 8l3-2M16 15l5 5m-10 7 8 1m-3 10 7-4m4 11 3-7m10 3-3-7m12-6-8-1m4-12-6 5"/>',
  trilobite: '<ellipse cx="30" cy="26" rx="14" ry="21"/><path d="M19 13h22M17 20h26M16 26h28M18 32h24M20 38h20M30 7v37"/>',
  shell: '<path d="M30 46 12 30C-3 9 22 2 30 10 40 2 63 9 48 30Zm0 0L14 14m16 32L22 8m8 38V10m0 36L38 8m-8 38 16-32"/>',
  'fern-leaf': '<path d="M13 43C23 38 40 27 48 6M23 36Q10 31 10 24q16 0 16 9m4-1q12 6 18-5-9-3-18 5m4-5Q20 20 22 13q11 0 15 10m2-1q13 2 17-8-9-2-17 8m4-9q-8-1-9-10 11-2 11 7"/>',
  'amber-insect': '<path d="M18 7 38 4 53 17 48 39 31 48 10 37 7 19Z"/><ellipse cx="30" cy="27" rx="6" ry="10"/><path d="m30 16-6-5m6 5 6-5m-11 10-9-5m8 11H14m11 5-7 7m17-18 9-5m-8 11h10m-11 5 7 7"/>',
  jaw: '<path d="M7 24q20-14 41-17l7 10-9 17Q26 51 8 41l-3-8 21 3 17-16z"/><path d="m40 24 3 6m-9-2 2 8m-9-3 1 7m-9-6-1 7M13 20l2 9 6-11 4 8 5-12 5 8"/>',
  tooth: '<path d="M13 12Q29 2 48 9l-7 11q-4 19-19 26 3-15-9-26z"/><path d="m14 17 26 3m-15 18 8-15"/>',
  fish: '<path d="M9 27 2 12 23 23l24-10 9 13-10 12-23-9L2 40zm13-1h29m-8-9-7 10 7 9m-12-4 3-6-3-6m18 3h1"/>',
  print: '<path d="M29 45q-14 4-12-10l4-9-13-8 3-7 14 7L24 4h8l3 14 13-8 5 7-14 11 3 9q-3 11-13 8z"/>',
};

export function fossilIcon(fossil, found) {
  return `<svg viewBox="0 0 60 52" aria-hidden="true" fill="${found ? color(fossil.color) : '#71554d'}" stroke="${found ? '#805833' : '#d2af85'}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${fossilShapes[fossil.id]}</svg>`;
}

export function siteIcon(site, locked) {
  const skyline = {
    amber: '<path fill="#c8794f" d="m6 46 28-27 11 5 4-14h15l13 13 20 23Z"/><path fill="#779047" d="M20 45V27h4v9h5v-5h4v8h-9v6ZM75 45V25h5v12h5v-6h4v10h-9v4Z"/>',
    fern: '<path fill="#718959" d="m2 46 25-28 11 9 19-19 16 13 23 25Z"/><path fill="#2c634e" d="m11 43 10-17 10 17zm49 1 11-22 13 22zm-32-3 16-22 14 22Z"/>',
    moon: '<path fill="#7f77a9" d="m2 46 27-30 9 7 20-17 17 14 20 26Z"/><path fill="#d9e4f3" d="m38 23 20-17 17 14-14-3-5 9-8-7zm-18 2 9-9 9 7-11-1Z"/>',
  };
  return `<svg viewBox="0 0 100 55" aria-hidden="true"><ellipse cx="50" cy="45" rx="46" ry="8" fill="${site.color}"/>${skyline[site.id]}${locked ? '<path d="M44 30v-4a6 6 0 0 1 12 0v4" fill="none" stroke="#493c4a" stroke-width="3"/><rect x="41" y="29" width="18" height="15" rx="3" fill="#554959" stroke="#f2e6d5"/><circle cx="50" cy="36" r="2" fill="#f2e6d5"/>' : ''}</svg>`;
}
