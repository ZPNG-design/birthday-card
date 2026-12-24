/**
 * Native-Style Apple SF Symbols Inline SVG Library
 * Monochrome / hierarchical 1.65px rounded stroke weight on a 24x24 optical grid.
 */

const PATHS = {
  cube: '<path d="M12 2.75 4.25 7.15v9.7L12 21.25l7.75-4.4v-9.7L12 2.75Z"/><path d="M4.4 7.25 12 11.6l7.6-4.35"/><path d="M12 11.6v9.5"/>',
  flame: '<path d="M12.2 2.75c.6 3.1-1.9 4.7-1.9 7.35 0 1.4.95 2.4 2.1 2.4 1.35 0 2.25-1.1 2.25-2.65 0-.85-.28-1.6-.65-2.2 2.35 1.45 3.75 3.95 3.75 6.6 0 3.75-2.65 6.5-5.75 6.5-3.25 0-5.75-2.55-5.75-6.1 0-3.35 2.15-6.2 5.95-11.9Z"/>',
  photo: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.4"/><path d="m4.5 16.8 4.4-4.2a1.4 1.4 0 0 1 1.95.03l2.65 2.62 1.85-1.75a1.4 1.4 0 0 1 1.94.04L19.5 15.8"/>',
  envelope: '<rect x="3.25" y="5.25" width="17.5" height="13.5" rx="2.75"/><path d="m4.2 6.6 6.75 5.45a1.65 1.65 0 0 0 2.1 0L19.8 6.6"/>',
  gift: '<rect x="3.75" y="8.5" width="16.5" height="3.5" rx="1.2"/><path d="M5.25 12v6.75a2 2 0 0 0 2 2h9.5a2 2 0 0 0 2-2V12"/><path d="M12 8.5v12.25"/><path d="M12 8.5H8.6a2.1 2.1 0 1 1 0-4.2c2.1 0 3.4 2.45 3.4 4.2Z"/><path d="M12 8.5h3.4a2.1 2.1 0 1 0 0-4.2c-2.1 0-3.4 2.45-3.4 4.2Z"/>',
  share: '<path d="M12 3.5v11"/><path d="m8 7.5 4-4 4 4"/><path d="M5.25 11.5v7.25a2 2 0 0 0 2 2h9.5a2 2 0 0 0 2-2V11.5"/>',
  wind: '<path d="M3.5 9h10.25a2.5 2.5 0 1 0-2.5-2.5"/><path d="M3.5 12.75h13.75a2.25 2.25 0 1 1-2.25 2.25"/><path d="M3.5 16.5h7.25a2 2 0 1 1-2 2"/>',
  mic: '<rect x="9" y="3.25" width="6" height="10.25" rx="3"/><path d="M6.25 11.25a5.75 5.75 0 0 0 11.5 0"/><path d="M12 17v3.75"/><path d="M9 20.75h6"/>',
  sparkles: '<path d="M12 3.25 13.55 8.45 18.75 10l-5.2 1.55L12 16.75l-1.55-5.2L5.25 10l5.2-1.55L12 3.25Z"/><path d="M18.2 15.25 18.9 17.6 21.25 18.3l-2.35.7-.7 2.35-.7-2.35-2.35-.7 2.35-.7.7-2.35Z"/>',
  speaker: '<path d="M4.5 9.75h3.2l4.55-3.9v12.3l-4.55-3.9H4.5a1 1 0 0 1-1-1v-2.5a1 1 0 0 1 1-1Z"/><path d="M15.6 9.1a4.2 4.2 0 0 1 0 5.8"/><path d="M18.1 6.7a7.5 7.5 0 0 1 0 10.6"/>',
  speakerSlash: '<path d="M4.5 9.75h3.2l4.55-3.9v12.3l-4.55-3.9H4.5a1 1 0 0 1-1-1v-2.5a1 1 0 0 1 1-1Z"/><path d="m16 9.5 4.5 5"/><path d="m20.5 9.5-4.5 5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2"/><path d="M12 19v2"/><path d="M4.93 4.93 6.34 6.34"/><path d="M17.66 17.66 19.07 19.07"/><path d="M3 12h2"/><path d="M19 12h2"/><path d="M4.93 19.07 6.34 17.66"/><path d="M17.66 6.34 19.07 4.93"/>',
  moon: '<path d="M19.35 14.6A7.6 7.6 0 0 1 9.4 4.65a7.75 7.75 0 1 0 9.95 9.95Z"/>',
  sliders: '<path d="M4 7h6"/><path d="M14 7h6"/><circle cx="12" cy="7" r="2"/><path d="M4 12h10"/><path d="M18 12h2"/><circle cx="16" cy="12" r="2"/><path d="M4 17h4"/><path d="M12 17h8"/><circle cx="10" cy="17" r="2"/>',
  eye: '<path d="M2.75 12s3.5-6 9.25-6 9.25 6 9.25 6-3.5 6-9.25 6-9.25-6-9.25-6Z"/><circle cx="12" cy="12" r="2.6"/>',
  eyeSlash: '<path d="M3.5 3.5 20.5 20.5"/><path d="M10.4 6.2A9.9 9.9 0 0 1 12 6c5.75 0 9.25 6 9.25 6a16.4 16.4 0 0 1-3.3 3.9"/><path d="M6.4 8.2A16.5 16.5 0 0 0 2.75 12s3.5 6 9.25 6c1.5 0 2.85-.38 4.05-1"/>',
  contrast: '<circle cx="12" cy="12" r="8.25"/><path d="M12 3.75v16.5a8.25 8.25 0 0 0 0-16.5Z" fill="currentColor" stroke="none"/>',
  lock: '<rect x="5" y="10.5" width="14" height="9.75" rx="2.5"/><path d="M8.25 10.5V7.75a3.75 3.75 0 0 1 7.5 0v2.75"/>',
  sealCheck: '<path d="m9.2 12.2 2 2 4-4.2"/><circle cx="12" cy="12" r="8.25"/>',
  xmark: '<path d="M6.5 6.5 17.5 17.5"/><path d="M17.5 6.5 6.5 17.5"/>',
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  trash: '<path d="M4.75 7h14.5"/><path d="M9.25 7V5.25a1.5 1.5 0 0 1 1.5-1.5h2.5a1.5 1.5 0 0 1 1.5 1.5V7"/><path d="M6.5 7l.8 11.75a2 2 0 0 0 2 1.85h5.4a2 2 0 0 0 2-1.85L17.5 7"/>',
  link: '<path d="M9.75 14.25 14.25 9.75"/><path d="M11 6.75 12.8 5a3.6 3.6 0 1 1 5.1 5.1l-1.75 1.75"/><path d="M13 17.25 11.2 19a3.6 3.6 0 1 1-5.1-5.1l1.75-1.75"/>',
  download: '<path d="M12 4v11.5"/><path d="m8 11.5 4 4 4-4"/><path d="M5 18.75h14"/>',
  upload: '<path d="M12 15.5V4"/><path d="m8 8 4-4 4 4"/><path d="M5 18.75h14"/>',
  seal: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2"/><path d="M12 19.5v2"/><path d="M2.5 12h2"/><path d="M19.5 12h2"/>',
  chevronDown: '<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>',
};

export function sfIcon(name, size = 18, extraClass = '') {
  const path = PATHS[name] || PATHS.sparkles;
  const cls = extraClass ? `sf-symbol ${extraClass}` : 'sf-symbol';
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

export function hydrateStaticIcons(root = document) {
  root.querySelectorAll('[data-sf]').forEach((el) => {
    const name = el.getAttribute('data-sf');
    const size = parseInt(el.getAttribute('data-sf-size') || '18', 10);
    el.innerHTML = sfIcon(name, size);
  });
}
