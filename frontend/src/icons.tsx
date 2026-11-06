/* Iconos SVG (estilo Lucide, stroke 1.8) — sin emojis */
type P = React.SVGProps<SVGSVGElement>;
const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  viewBox: '0 0 24 24',
};

export const Icon = {
  bolt: (p: P) => (<svg {...base} {...p}><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" /></svg>),
  tag: (p: P) => (<svg {...base} {...p}><path d="M3 7v5.2a2 2 0 0 0 .6 1.4l7.8 7.8a2 2 0 0 0 2.8 0l5.2-5.2a2 2 0 0 0 0-2.8l-7.8-7.8A2 2 0 0 0 12.2 3H7a4 4 0 0 0-4 4Z" /><circle cx="7.5" cy="7.5" r="1.5" /></svg>),
  gauge: (p: P) => (<svg {...base} {...p}><path d="M12 14 16 9" /><path d="M3.5 18a9 9 0 1 1 17 0" /></svg>),
  clock: (p: P) => (<svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>),
  calendar: (p: P) => (<svg {...base} {...p}><rect x="3" y="4.5" width="18" height="16" rx="2" /><path d="M3 9h18M8 2.5v4M16 2.5v4" /></svg>),
  calendarCheck: (p: P) => (<svg {...base} {...p}><rect x="3" y="4.5" width="18" height="16" rx="2" /><path d="M3 9h18M8 2.5v4M16 2.5v4M9 15l2 2 4-4" /></svg>),
  check: (p: P) => (<svg {...base} {...p} strokeWidth={2}><path d="m20 6-11 11-5-5" /></svg>),
  alert: (p: P) => (<svg {...base} {...p} strokeWidth={2}><path d="M12 9v4M12 17h.01" /><path d="M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /></svg>),
  sun: (p: P) => (<svg {...base} {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>),
  moon: (p: P) => (<svg {...base} {...p}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></svg>),
  logout: (p: P) => (<svg {...base} {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg>),
  user: (p: P) => (<svg {...base} {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>),
  shield: (p: P) => (<svg {...base} {...p}><path d="M12 2 4 5v6c0 5 3.4 8.5 8 11 4.6-2.5 8-6 8-11V5l-8-3Z" /></svg>),
  list: (p: P) => (<svg {...base} {...p}><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>),
  grid: (p: P) => (<svg {...base} {...p}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></svg>),
  sliders: (p: P) => (<svg {...base} {...p}><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" /></svg>),
  building: (p: P) => (<svg {...base} {...p}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M9 8h.01M15 8h.01M9 12h.01M15 12h.01M9 16h6" /></svg>),
  mail: (p: P) => (<svg {...base} {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>),
  lock: (p: P) => (<svg {...base} {...p}><rect x="4" y="11" width="16" height="9" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>),
  trend: (p: P) => (<svg {...base} {...p}><path d="M3 17l6-6 4 4 7-7M14 8h7v7" /></svg>),
  wallet: (p: P) => (<svg {...base} {...p}><path d="M3 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M16 12h.01" /></svg>),
  x: (p: P) => (<svg {...base} {...p} strokeWidth={2}><path d="M18 6 6 18M6 6l12 12" /></svg>),
  arrowRight: (p: P) => (<svg {...base} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>),
};
