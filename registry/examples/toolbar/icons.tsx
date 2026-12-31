const icon = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
);

export const icons = {
  undo: icon("M8.5 5 4 9.5 8.5 14M4.5 9.5H14a5.5 5.5 0 0 1 0 11h-3"),
  redo: icon("M15.5 5 20 9.5 15.5 14M19.5 9.5H10a5.5 5.5 0 0 0 0 11h3"),
  note: icon("M4.5 4.5h15v9l-6 6h-9zM19.5 13.5h-6v6"),
  copy: icon("M9 9h10.5v10.5H9zM15 9V4.5H4.5V15H9"),
  remove: icon("M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7"),
  tidy: icon("M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z"),
  grid: icon("M4.5 9.5h15M4.5 14.5h15M9.5 4.5v15M14.5 4.5v15"),
  color: icon("M12 3.5c3.5 4 6 6.8 6 10a6 6 0 0 1-12 0c0-3.2 2.5-6 6-10Z"),
  zoom: icon("M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.2 15.2 20 20"),
  bold: icon("M7.5 5h5.5a3.5 3.5 0 0 1 0 7H7.5zM7.5 12h6.5a3.5 3.5 0 0 1 0 7H7.5z"),
  italic: icon("M10 5h7M7 19h7M14 5l-4 14"),
  underline: icon("M7 4.5v7a5 5 0 0 0 10 0v-7M6 20h12"),
  strike: icon("M4.5 12h15M16 7.5C15.5 6 14 5 12 5 9.5 5 8 6.3 8 8c0 1.5 1 2.5 4 4M8 16.5c.5 1.5 2 2.5 4 2.5 2.5 0 4.2-1.3 4.2-3.2 0-.7-.2-1.3-.6-1.8"),
  left: icon("M4.5 6h15M4.5 12h9M4.5 18h12"),
  center: icon("M4.5 6h15M7.5 12h9M6 18h12"),
  right: icon("M4.5 6h15M10.5 12h9M7.5 18h12"),
  list: icon("M9.5 6.5h10M9.5 12h10M9.5 17.5h10M4.8 6.5h.01M4.8 12h.01M4.8 17.5h.01"),
  link: icon("M10 14a4.5 4.5 0 0 0 6.4 0l3-3A4.5 4.5 0 0 0 13 4.6l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"),
  comment: icon("M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.5-4.5A7.5 7.5 0 1 1 20 11.5Z"),
};
