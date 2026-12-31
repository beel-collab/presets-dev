const icon = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
);

export const archiveIcon = icon("M4 8v10a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 18V8M3 4.5h18V8H3zM10 12h4");
export const deleteIcon = icon("M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7M10.2 11v5M13.8 11v5");
export const mailIcon = icon("M3.5 6h17v12.5h-17zM4 6.5l8 6.5 8-6.5");
export const checkIcon = icon("m5 12.5 4.5 4.5L19 7.5");
