"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  Camera,
  ChevronDown,
  Flame,
  LineChart,
  Link2,
  MapPin,
  Menu,
  Search,
  Tag,
  User,
  X,
} from "lucide-react";
import { DealoLogo } from "@/components/brand/DealoLogo";
import { useAuth } from "@/components/providers/AuthProvider";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion/tokens";

interface SuggestionProduct {
  slug: string;
  name: string;
  brandName: string;
  categoryName: string;
  modelNumber: string | null;
  imageUrl: string;
  displayPrice: string;
  retailerName: string | null;
}

interface SuggestionCategory {
  slug: string;
  name: string;
}

const MEGA_DESTINATIONS = [
  {
    label: "Discover Magazine",
    href: "/discover",
    desc: "Editorial picks, launches, and budget collections",
    icon: Flame,
  },
  {
    label: "Product Categories",
    href: "/categories",
    desc: "Smartphones, laptops, audio, cameras & TVs",
    icon: Tag,
  },
  {
    label: "Verified Deals",
    href: "/deals",
    desc: "Genuine discounts checked against stored MRP",
    icon: Tag,
  },
  {
    label: "Local Stores",
    href: "/local",
    desc: "Hyderabad & expanding verified pickup stores",
    icon: MapPin,
  },
  {
    label: "Dealo Lens",
    href: "/lens",
    desc: "Upload a photo to match catalog products",
    icon: Camera,
  },
  {
    label: "Price Tracking",
    href: "/price-history",
    desc: "Historical observations & price-drop alerts",
    icon: LineChart,
  },
  {
    label: "Buying Guides",
    href: "/guides",
    desc: "Independent SKU & specification research",
    icon: BookOpen,
  },
];

const MEGA_CATEGORY_PREVIEWS = [
  {
    name: "Smartphones",
    href: "/categories/smartphones",
    image: "/images/products/smartphone-pro.svg",
  },
  {
    name: "Laptops",
    href: "/categories/laptops",
    image: "/images/products/laptop-pro.svg",
  },
  {
    name: "Audio",
    href: "/categories/audio",
    image: "/images/products/headphones-anc.svg",
  },
];

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, wishlist, alerts } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [discoverOpen, setDiscoverOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<{
    products: SuggestionProduct[];
    categories: SuggestionCategory[];
    isUrl: boolean;
  }>({ products: [], categories: [], isUrl: false });

  const discoverRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const isDarkHeroRoute =
    pathname === "/" ||
    pathname === "/connect" ||
    pathname === "/compare" ||
    pathname === "/discover" ||
    pathname === "/assistant" ||
    pathname === "/business";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (discoverRef.current && !discoverRef.current.contains(e.target as Node)) {
        setDiscoverOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setDiscoverOpen(false);
        setSearchOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const json = await res.json();
        setSuggestions({
          products: json.products || [],
          categories: json.categories || [],
          isUrl: Boolean(json.parsed?.isUrl),
        });
      } catch {
        // Ignore abort
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  }

  const useDarkSurface = isDarkHeroRoute && !scrolled;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        useDarkSurface
          ? "bg-[#080811]/35 backdrop-blur-md border-b border-pure/10 text-porcelain"
          : "bg-pure/94 backdrop-blur-xl border-b border-border text-obsidian shadow-xs"
      }`}
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
          scrolled ? "h-14" : "h-16"
        }`}
      >
        <Link href="/" aria-label="Dealo home" className="shrink-0">
          <DealoLogo variant={useDarkSurface ? "light" : "dark"} size="sm" />
        </Link>

        {/* Minimal Navigation */}
        <nav className="hidden lg:flex items-center gap-7 text-[13px] font-semibold">
          <Link
            href="/compare"
            className={`transition-colors ${
              pathname === "/compare"
                ? useDarkSurface
                  ? "text-lavender"
                  : "text-violet"
                : useDarkSurface
                ? "text-porcelain/85 hover:text-pure"
                : "text-obsidian/80 hover:text-violet"
            }`}
          >
            Compare
          </Link>

          <div ref={discoverRef} className="relative">
            <button
              type="button"
              aria-expanded={discoverOpen}
              onClick={() => setDiscoverOpen((p) => !p)}
              className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
                pathname === "/discover"
                  ? useDarkSurface
                    ? "text-lavender"
                    : "text-violet"
                  : useDarkSurface
                  ? "text-porcelain/85 hover:text-pure"
                  : "text-obsidian/80 hover:text-violet"
              }`}
            >
              Discover
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  discoverOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {discoverOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE.out }}
                  className="absolute -left-24 top-full mt-3 w-[680px] rounded-3xl border border-border bg-pure p-5 text-obsidian shadow-2xl"
                >
                  <div className="grid grid-cols-12 gap-5">
                    <div className="col-span-7 grid grid-cols-1 gap-1">
                      {MEGA_DESTINATIONS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setDiscoverOpen(false)}
                            className="flex items-start gap-3 rounded-xl px-3 py-2 hover:bg-porcelain transition-colors"
                          >
                            <span className="mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-violet/10 text-violet shrink-0">
                              <Icon className="h-3.5 w-3.5" />
                            </span>
                            <div>
                              <p className="text-xs font-bold text-obsidian">{item.label}</p>
                              <p className="text-[11px] text-muted">{item.desc}</p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>

                    <div className="col-span-5 flex flex-col justify-between rounded-2xl bg-porcelain p-4 space-y-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-violet">
                          Featured Collections
                        </p>
                        <div className="mt-2.5 space-y-2">
                          {MEGA_CATEGORY_PREVIEWS.map((cat) => (
                            <Link
                              key={cat.href}
                              href={cat.href}
                              onClick={() => setDiscoverOpen(false)}
                              className="flex items-center gap-3 rounded-xl bg-pure p-2 border border-border hover:border-violet transition-colors"
                            >
                              <img
                                src={cat.image}
                                alt={cat.name}
                                className="h-9 w-9 rounded-lg object-contain bg-porcelain p-1"
                              />
                              <span className="text-xs font-bold text-obsidian">
                                {cat.name}
                              </span>
                            </Link>
                          ))}
                        </div>
                      </div>
                      <Link
                        href="/discover"
                        onClick={() => setDiscoverOpen(false)}
                        className="inline-flex items-center justify-between rounded-xl bg-obsidian px-3.5 py-2 text-xs font-bold text-pure hover:bg-violet transition-colors"
                      >
                        Explore Discover Magazine
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href="/connect"
            className={`transition-colors ${
              pathname === "/connect"
                ? useDarkSurface
                  ? "text-lavender"
                  : "text-violet"
                : useDarkSurface
                ? "text-porcelain/85 hover:text-pure"
                : "text-obsidian/80 hover:text-violet"
            }`}
          >
            Dealo Connect
          </Link>

          <Link
            href="/assistant"
            className={`transition-colors ${
              pathname === "/assistant"
                ? useDarkSurface
                  ? "text-lavender"
                  : "text-violet"
                : useDarkSurface
                ? "text-porcelain/85 hover:text-pure"
                : "text-obsidian/80 hover:text-violet"
            }`}
          >
            Dealo AI
          </Link>

          <Link
            href="/business"
            className={`transition-colors ${
              pathname === "/business"
                ? useDarkSurface
                  ? "text-lavender"
                  : "text-violet"
                : useDarkSurface
                ? "text-porcelain/85 hover:text-pure"
                : "text-obsidian/80 hover:text-violet"
            }`}
          >
            Business
          </Link>
        </nav>

        {/* Search & Account Icons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((p) => !p)}
            aria-label="Open universal search"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer ${
              useDarkSurface
                ? "border-pure/20 bg-pure/10 text-pure hover:border-lavender"
                : "border-border bg-porcelain text-obsidian hover:border-violet"
            }`}
          >
            <Search className="h-4 w-4" />
          </button>

          <Link
            href={user ? "/profile" : "/login"}
            aria-label={user ? "Customer account" : "Sign in"}
            className={`relative inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-xs font-semibold transition-colors ${
              useDarkSurface
                ? "bg-pure text-obsidian hover:bg-lavender"
                : "bg-obsidian text-pure hover:bg-violet"
            }`}
          >
            <User className="h-3.5 w-3.5" />
            <span className="hidden sm:inline max-w-[90px] truncate">
              {user ? user.displayName?.split(" ")[0] || "Account" : "Account"}
            </span>
            {(wishlist.length > 0 || alerts.length > 0) && (
              <span className="h-2 w-2 rounded-full bg-savings" />
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border lg:hidden ${
              useDarkSurface ? "border-pure/20 text-pure" : "border-border text-obsidian"
            }`}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            ref={searchRef}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: MOTION_DURATION.fast }}
            className="border-t border-border bg-pure text-obsidian shadow-xl"
          >
            <div className="mx-auto max-w-3xl px-4 py-4">
              <form onSubmit={handleSearchSubmit} className="relative flex gap-2">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  autoFocus
                  type="search"
                  value={query}
                  onChange={(e) => {
                    const next = e.target.value;
                    setQuery(next);
                    if (next.trim().length < 2) {
                      setSuggestions({ products: [], categories: [], isUrl: false });
                    }
                  }}
                  placeholder="Search product names, model numbers, or paste Amazon / Flipkart URL..."
                  className="flex-1 rounded-xl border border-border bg-porcelain py-2.5 pl-10 pr-4 text-sm text-obsidian focus:border-violet focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-violet px-5 py-2.5 text-xs font-bold text-pure hover:bg-violet/90 cursor-pointer"
                >
                  Search
                </button>
              </form>

              {query.trim().length >= 2 && (
                <div className="mt-3 rounded-2xl border border-border bg-pure overflow-hidden">
                  {suggestions.isUrl && (
                    <div className="flex items-center gap-2 border-b border-border bg-violet/5 px-4 py-2 text-xs font-medium text-violet">
                      <Link2 className="h-3.5 w-3.5" />
                      Retailer URL detected — matching product identifiers
                    </div>
                  )}
                  {suggestions.products.length > 0 ? (
                    <ul className="divide-y divide-border">
                      {suggestions.products.map((p) => (
                        <li key={p.slug}>
                          <Link
                            href={`/products/${p.slug}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-porcelain"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={p.imageUrl}
                                alt={p.name}
                                className="h-9 w-9 rounded-lg bg-porcelain p-1 object-contain"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-obsidian">
                                  {p.name}
                                </p>
                                <p className="truncate text-[11px] text-muted">
                                  {p.brandName} · {p.modelNumber || p.categoryName}
                                </p>
                              </div>
                            </div>
                            <span className="text-xs font-bold text-savings shrink-0">
                              {p.displayPrice}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="px-4 py-3 text-xs text-muted">
                      Press Enter to run full catalog search.
                    </div>
                  )}
                  <Link
                    href={`/search?q=${encodeURIComponent(query)}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center justify-between border-t border-border bg-porcelain px-4 py-2 text-xs font-semibold text-obsidian hover:text-violet"
                  >
                    <span>See all results for &ldquo;{query}&rdquo;</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: MOTION_DURATION.normal }}
            className="overflow-hidden border-t border-border bg-pure text-obsidian px-4 py-4 lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              <Link href="/discover" onClick={() => setMobileOpen(false)} className="rounded-xl bg-porcelain px-3 py-2.5">
                Discover
              </Link>
              <Link href="/compare" onClick={() => setMobileOpen(false)} className="rounded-xl bg-porcelain px-3 py-2.5">
                Compare
              </Link>
              <Link href="/connect" onClick={() => setMobileOpen(false)} className="rounded-xl bg-violet/10 text-violet px-3 py-2.5">
                Dealo Connect
              </Link>
              <Link href="/assistant" onClick={() => setMobileOpen(false)} className="rounded-xl bg-porcelain px-3 py-2.5">
                Dealo AI
              </Link>
              <Link href="/lens" onClick={() => setMobileOpen(false)} className="rounded-xl bg-porcelain px-3 py-2.5">
                Dealo Lens
              </Link>
              <Link href="/local" onClick={() => setMobileOpen(false)} className="rounded-xl bg-porcelain px-3 py-2.5">
                Local Stores
              </Link>
              <Link href="/deals" onClick={() => setMobileOpen(false)} className="rounded-xl bg-porcelain px-3 py-2.5">
                Verified Deals
              </Link>
              <Link href="/price-history" onClick={() => setMobileOpen(false)} className="rounded-xl bg-porcelain px-3 py-2.5">
                Price Tracking
              </Link>
              <Link href="/wishlist" onClick={() => setMobileOpen(false)} className="rounded-xl bg-porcelain px-3 py-2.5">
                Wishlist ({wishlist.length})
              </Link>
              <Link href="/alerts" onClick={() => setMobileOpen(false)} className="rounded-xl bg-porcelain px-3 py-2.5">
                Alerts ({alerts.length})
              </Link>
              <Link href="/business" onClick={() => setMobileOpen(false)} className="col-span-2 rounded-xl bg-obsidian text-pure px-3 py-2.5 text-center">
                Dealo Business Portal
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
