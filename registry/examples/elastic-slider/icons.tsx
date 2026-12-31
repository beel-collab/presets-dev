import type { ReactNode } from "react";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export const Quiet = () => (
  <Icon>
    <path d="M13 5 8.5 9H5v6h3.5l4.5 4Z" />
  </Icon>
);
export const Loud = () => (
  <Icon>
    <path d="M11 5 6.5 9H3v6h3.5l4.5 4ZM15 9a4.2 4.2 0 0 1 0 6M18 6a8.5 8.5 0 0 1 0 12" />
  </Icon>
);
export const Dim = () => (
  <Icon>
    <circle cx="12" cy="12" r="3.25" />
    <path d="M12 5v.01M12 19v.01M5 12h.01M19 12h.01M7 7h.01M17 17h.01M7 17h.01M17 7h.01" />
  </Icon>
);
export const Sunny = () => (
  <Icon>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
  </Icon>
);
export const Small = () => (
  <Icon>
    <path d="m8 16 4-9 4 9M9.4 13h5.2" />
  </Icon>
);
export const Large = () => (
  <Icon>
    <path d="m4.5 20 7.5-17 7.5 17M7.2 14h9.6" />
  </Icon>
);
