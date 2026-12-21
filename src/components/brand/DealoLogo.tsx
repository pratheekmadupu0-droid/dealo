import React from "react";

interface DealoLogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

/**
 * Renders the approved Dealo handshake logo with transparent background:
 * - variant="dark": renders on light/porcelain backgrounds (original #5500FF & #07112F)
 * - variant="light": renders on dark obsidian/midnight-navy backgrounds (#A476FF & #F7F7FA)
 * Preserves 100% of original proportions, typography, and handshake geometry.
 */
export function DealoLogo({
  variant = "dark",
  size = "md",
  showTagline = false,
}: DealoLogoProps) {
  const heightClass =
    size === "sm" ? "h-7" : size === "lg" ? "h-10" : "h-8";

  const src =
    variant === "light"
      ? "/images/dealo-logo-dark.png"
      : "/images/dealo-logo-transparent.png";

  return (
    <span className="inline-flex flex-col items-start select-none">
      <img
        src={src}
        alt="Dealo"
        className={`${heightClass} w-auto object-contain`}
      />
      {showTagline && (
        <span
          className={`text-[11px] font-medium tracking-wide mt-1.5 ${
            variant === "light" ? "text-lavender/80" : "text-muted"
          }`}
        >
          Great deals aren&apos;t found. They&apos;re made.
        </span>
      )}
    </span>
  );
}
