const paths = {
  home:'<path d="m3 10 9-7 9 7v10H4V10m6 10v-7h5v7"/>',
  paw:'<ellipse cx="5" cy="10" rx="2" ry="3"/><ellipse cx="10" cy="6" rx="2" ry="3"/><ellipse cx="16" cy="6" rx="2" ry="3"/><ellipse cx="20" cy="11" rx="2" ry="2.7"/><path d="M7 16q5-10 10 0 4 7-3 4l-2-.5-2 .5q-7 2-3-4Z"/>',
  bell:'<path d="M4 17h16l-2-4V9a6 6 0 0 0-12 0v4Zm6 3q2 3 4 0"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 11h18"/>',
  people:'<circle cx="9" cy="8" r="3"/><path d="M2 20v-2a7 7 0 0 1 14 0v2m0-15a3 3 0 0 1 0 6m2 3q4 1 4 6"/>',
  pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  plus:'<path d="M12 4v16M4 12h16"/>',
  book:'<path d="M4 5q4-2 8 1 4-3 8-1v14q-4-2-8 1-4-3-8-1Zm8 1v14"/>',
  scale:'<rect x="3" y="4" width="18" height="17" rx="4"/><path d="M7 9q5-5 10 0l-3 4h-4Zm5 3 2-4"/>',
  shot:'<path d="m15 3 6 6m-3-3-3 3m-3-4 7 7m-6-6-8 8 5 5 8-8M5 18l-3 3m6-10 3 3"/>',
  bug:'<rect x="7" y="7" width="10" height="13" rx="5"/><path d="m9 7-2-3m8 3 2-3M3 11h4m10 0h4M3 16h4m10 0h4m-9-5v6"/>',
  heart:'<path d="M12 20 4 12C-2 4 7 0 12 7c5-7 14-3 8 5Z"/>',
  cam:'<path d="M3 7h5l2-3h4l2 3h5v13H3Z"/><circle cx="12" cy="13" r="3.5"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  check:'<path d="m4 12 5 5 11-12"/>',
  edit:'<path d="m13 6 5 5m-14 9 5-1L21 7l-5-5L4 14Z"/>',
  msg:'<path d="M21 12a9 9 0 0 1-13 8l-5 1 1-5a9 9 0 1 1 17-4Z"/>',
  flag:'<path d="M5 21V3q4-2 7 0t7 0v10q-4 2-7 0t-7 0"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  chev:'<path d="m9 5 7 7-7 7"/>'
};
export function icon(n){
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+(paths[n]||paths.paw)+'</svg>'
}
