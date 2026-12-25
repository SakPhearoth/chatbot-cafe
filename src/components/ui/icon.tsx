const paths = {
  wifi: "M3 9a14 14 0 0 1 18 0M6.5 13a9 9 0 0 1 11 0M10 17a4 4 0 0 1 4 0M12 20v.1",
  sockets: "M9 3v5M15 3v5M6 8h12v4a6 6 0 0 1-12 0zM12 18v3",
  workspace: "M5 5h14v9H5zM2 18h20M9 21l1-3M15 21l-1-3",
  toilet: "M6 3h12v18H6zM14.5 12v1M3 21h18",
  menu: "M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h2a2.5 2.5 0 0 1 0 5h-2M9 3v3M12.5 3v3",
  visit: "M12 21s-7-6.5-7-11a7 7 0 0 1 14 0c0 4.5-7 11-7 11zM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z",
  tea: "M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h2a2.5 2.5 0 0 1 0 5h-2M10 9v3M8.5 12h3v3.5h-3zM10.5 3v3",
  glass: "M7 7h10l-1.2 14H8.2zM12 7l1.5-4.5H17M7.5 12h9",
  bun: "M3 14c0-4.5 4-7.5 9-7.5s9 3 9 7.5c0 2-1 3-3 3H6c-2 0-3-1-3-3zM8.5 10.5l1-.8M12.5 9.5l1.2.4M16 11.8l.8.9",
  up: "M12 19V5M6 11l6-6 6 6",
  down: "M6 9l6 6 6-6",
  left: "M15 6l-6 6 6 6",
  right: "M9 6l6 6-6 6",
  pause: "M9 6v12M15 6v12",
  play: "M8 5l11 7-11 7z",
  faq: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .8-1 1.7M12 16.8v.2",
  chat: "M4 5h16v11H11l-5 4v-4H4z",
  close: "M6 6l12 12M18 6L6 18",
  send: "M5 12h13M12 6l6 6-6 6",
};

export type IconName = keyof typeof paths;

export function Icon({ name, className = "size-6.5" }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`flex-none ${className}`}
    >
      <path d={paths[name]} />
    </svg>
  );
}
