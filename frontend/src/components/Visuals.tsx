import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export type IconName =
  | "arrow"
  | "book"
  | "chat"
  | "check"
  | "close"
  | "heart"
  | "leaf"
  | "menu"
  | "shield"
  | "spark";

const iconPaths: Record<IconName, string> = {
  arrow: "M5 12h14m-6-6 6 6-6 6",
  book: "M5 3h12l3 3v15H5V3Zm4 5h6m-6 4h7m-7 4h5",
  chat: "M21 11a9 9 0 0 1-9 9H4l1-5a9 9 0 1 1 16-4ZM8 10h8m-8 4h5",
  check: "m5 12 4 4L19 6",
  close: "m6 6 12 12M6 18 18 6",
  heart: "M20 5c-3-3-7-1-8 2-2-3-6-5-9-1-4 5 9 14 9 14s13-10 8-15Z",
  leaf: "M20 4C9 2 2 9 7 16S23 16 20 4ZM5 21 15 10M10 15v-5m0 5h5",
  menu: "M4 6h16M4 12h16M4 18h16",
  shield: "m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Zm-4 9 3 3 5-6",
  spark: "m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7Z",
};

export function Icon({
  name,
  className = "h-5 w-5",
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      className={`shrink-0 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}

export function Flower({
  teal = false,
  className = "h-32 w-32",
}: {
  teal?: boolean;
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 180 180" fill="none" aria-hidden="true">
      <path
        d="M90 27C111-5 140 10 137 42c36-9 54 25 25 47 31 23 13 57-20 49 0 34-36 44-53 15-23 27-54 12-48-20-35 7-50-30-20-47C-8 61 14 31 44 39 40 5 75-4 90 27Z"
        fill={teal ? "#91C9C5" : "#B9B8F0"}
      />
      <ellipse cx="71" cy="81" rx="5" ry="8" fill="#282A46" />
      <ellipse cx="108" cy="81" rx="5" ry="8" fill="#282A46" />
      <path d="M74 104q16 18 31-1" stroke="#282A46" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="56" cy="98" rx="9" ry="4" fill="#91C9C5" />
      <ellipse cx="122" cy="98" rx="9" ry="4" fill="#91C9C5" />
    </svg>
  );
}

export function LinkButton({
  to,
  children,
  secondary = false,
  className = "",
}: {
  to: string;
  children: ReactNode;
  secondary?: boolean;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={`inline-flex min-h-11 items-center justify-center gap-3 rounded-full px-6 py-3 text-sm font-medium transition duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-4 ${
        secondary
          ? "border border-line bg-white/80 text-ink hover:bg-white"
          : "bg-sage text-white hover:bg-sage-mid"
      } ${className}`}
    >
      {children}
      <Icon name="arrow" className="h-4 w-4" />
    </Link>
  );
}
