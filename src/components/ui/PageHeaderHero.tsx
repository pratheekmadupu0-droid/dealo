import React from "react";

interface PageHeaderHeroProps {
  eyebrow: string;
  title: string;
  accentText?: string;
  description: string;
  rightSlot?: React.ReactNode;
}

/**
 * Editorial Obsidian/Midnight-Navy header band shared across service pages
 * to maintain visual continuity with the homepage hero.
 */
export function PageHeaderHero({
  eyebrow,
  title,
  accentText,
  description,
  rightSlot,
}: PageHeaderHeroProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#080811] via-[#101027] to-[#131330] text-porcelain border-b border-pure/10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[8%] h-72 w-72 rounded-full bg-violet/22 blur-[110px]"
      />
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-12 items-center">
          <div className={rightSlot ? "lg:col-span-7 space-y-3" : "lg:col-span-9 space-y-3"}>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-lavender">
              {eyebrow}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-pure leading-[1.08]">
              {title}{" "}
              {accentText && <span className="text-lavender">{accentText}</span>}
            </h1>
            <p className="max-w-2xl text-sm sm:text-base text-porcelain/75 leading-relaxed">
              {description}
            </p>
          </div>
          {rightSlot && <div className="lg:col-span-5">{rightSlot}</div>}
        </div>
      </div>
    </section>
  );
}
