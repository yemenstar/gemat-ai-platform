const paths: Record<string, string> = {
  chat: "M4 5h16v11H9l-5 4zM8 9h8M8 12h5",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  match: "M9 12a4 4 0 1 1 0-8 4 4 0 0 1 0 8zM2.5 20a6.5 6.5 0 0 1 10-5.4M14 17l2.5 2.5L21 14",
  video: "M3 6h12v12H3zM15 11l6-3v8l-6-3z",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  check: "M6 4h12v17H6zM9 2.5h6v3H9zM9 13l2 2 4-4.5",
  order: "M4 7h16l-1.5 13h-13zM8.5 7a3.5 3.5 0 0 1 7 0M9 12h6",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  play: "M3 5h18v14H3zM10 9l5 3-5 3z",
  gear: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  chart: "M4 20h16M7 20v-6M12 20V5M17 20v-9",
  phone: "M7 3h10v18H7zM11 18h2",
};
export default function Icon({ name }: { name: string }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}
