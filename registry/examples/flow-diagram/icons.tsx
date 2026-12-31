const paths = {
  window: "M4 5.5h16v13H4zM4 9.5h16",
  terminal: "M4 5h16v14H4zM7.5 9.5l3 2.5-3 2.5M13 15h3.5",
  clock: "M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 8v4.5l3 1.75",
  box: "m12 3.5 8 4.5v8l-8 4.5L4 16V8zM4 8l8 4.5L20 8M12 12.5v8",
  eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 14.75a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5Z",
  paper: "M6.5 3.5h11v17h-11zM9.5 8h5M9.5 12h5M9.5 16h3",
  mail: "M3.5 5.5h17v13h-17zM3.5 7l8.5 6.5L20.5 7",
  disk: "M5 6.5c0-1.65 3.15-3 7-3s7 1.35 7 3-3.15 3-7 3-7-1.35-7-3ZM5 6.5v11c0 1.65 3.15 3 7 3s7-1.35 7-3v-11M5 12c0 1.65 3.15 3 7 3s7-1.35 7-3",
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
