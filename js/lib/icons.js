const icon = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
export const ICONS = {
  close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
  back: icon('<path d="M15 5l-7 7 7 7"/>'),
  help: icon('<path d="M9 9.2a3 3 0 1 1 4.6 2.6c-1 .6-1.6 1.1-1.6 2.2"/><path d="M12 17.6v.1"/>'),
  plus: icon('<path d="M12 5v14M5 12h14"/>'),
  minus: icon('<path d="M5 12h14"/>'),
  gear: icon('<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.6M12 18.4V21M3 12h2.6M18.4 12H21M5.6 5.6l1.9 1.9M16.5 16.5l1.9 1.9M5.6 18.4l1.9-1.9M16.5 7.5l1.9-1.9"/>'),
  cup: icon('<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1.2 4.6 3.4 5M17 6h3c0 3-1.2 4.6-3.4 5M12 14v4M8 20h8"/>'),
  tools: icon('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'),
  stack: icon('<path d="M4 8l8-4 8 4-8 4zM4 12.5l8 4 8-4M4 17l8 4 8-4"/>'),
  undo: icon('<path d="M8 5L4 9l4 4"/><path d="M4 9h9a6 6 0 0 1 0 12h-2"/>'),
  trash: icon('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'),
  sound: icon('<path d="M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6"/>'),
  check: icon('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
};
