"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

const QUICK_PROMPTS = [
  { label: "iPhone 16 Pro", href: "/search?q=iPhone%2016%20Pro" },
  { label: "Laptops under ₹50,000", href: "/assistant?q=Best%20laptop%20under%20%E2%82%B950%2C000" },
  { label: "Sony WH-1000XM5", href: "/products/sony-wh-1000xm5-anc" },
  { label: "MacBook Air M3", href: "/products/apple-macbook-air-m3-13" },
];

export function HeroSearch() {
  const router = useRouter();
  const [value, setValue] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = value.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  }

  return (
    <div className="space-y-4">
      <form
        onSubmit={onSubmit}
        className="flex flex-col sm:flex-row gap-2 rounded-2xl border border-obsidian/15 bg-pure p-2 shadow-sm"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Search product, model number, brand, or paste Amazon / Flipkart URL"
            aria-label="Search Dealo catalog"
            className="w-full rounded-xl bg-transparent py-3 pl-11 pr-4 text-sm sm:text-base text-obsidian placeholder:text-muted/80 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet px-6 py-3 text-sm font-semibold text-pure hover:bg-violet/90 transition-colors cursor-pointer"
        >
          Compare Prices
          <ArrowRight className="h-4 w-4 text-pure" />
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-muted">Quick search:</span>
        {QUICK_PROMPTS.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-pure px-3 py-1 font-medium text-obsidian hover:border-obsidian transition-colors"
          >
            {item.href.startsWith("/assistant") && (
              <Sparkles className="h-3 w-3 text-emerald" />
            )}
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
