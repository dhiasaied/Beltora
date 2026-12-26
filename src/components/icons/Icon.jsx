const PATHS = {
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>,
  carton: <><path d="M3.5 8.5 12 4l8.5 4.5v8L12 21l-8.5-4.5z" /><path d="M3.5 8.5 12 13l8.5-4.5M12 13v8M7.7 6.3l8.6 4.5v3" /></>,
  heart: <path d="M12 20S4 15.2 4 9.4A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.4C20 15.2 12 20 12 20Z" />,
  list: <><path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2z" /><path d="M9 8.5h6M9 12.5h6" /></>,
  close: <path d="m5.5 5.5 13 13m0-13-13 13" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  bin: <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5m4-5.5v5.5" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  turn: <><path d="M20 12a8 8 0 1 1-2.6-5.9" /><path d="M20.5 3v4.2h-4.2" /></>,
  truck: <><path d="M2.5 6h11v10.5h-11zM13.5 9.5h4.3l3.7 3.7v3.3h-8" /><circle cx="7" cy="17.5" r="2" /><circle cx="17" cy="17.5" r="2" /></>,
  arrow: <path d="M4.5 12h15m-6-6 6 6-6 6" />,
  up: <path d="M12 19.5v-15m-6 6 6-6 6 6" />,
  grid: <path d="M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z" />
}

export default function Icon({ name, size = 22, filled = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  )
}

export function Logo() {
  return (
    <svg viewBox="0 0 32 26" width="34" height="28" aria-hidden="true">
      <path d="M8 1h16v13H8z" fill="#ff8f2b" /><path d="M14 1h4v5.5h-4z" fill="#ffe0b8" />
      <rect x="2" y="17" width="28" height="8" rx="4" fill="none" stroke="#fff" strokeWidth="2.4" /><circle cx="6.4" cy="21" r="1.5" fill="#fff" /><circle cx="16" cy="21" r="1.5" fill="#fff" /><circle cx="25.6" cy="21" r="1.5" fill="#fff" />
    </svg>
  )
}
