"use client";

import React from "react";
import Link from "next/link";
import { Heart, Trash2, ArrowUpRight } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

export default function WishlistPage() {
  const { user, loading, wishlist, toggleWishlist } = useAuth();

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-muted">
        Loading your wishlist...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-3xl border border-border bg-pure p-10 text-center space-y-4">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-ivory text-emerald">
            <Heart className="h-6 w-6" />
          </span>
          <h1 className="font-display text-2xl font-extrabold text-obsidian">
            Sign in to view your saved wishlist
          </h1>
          <p className="text-sm text-muted max-w-md mx-auto">
            Your wishlist is stored securely in your private Firebase profile so your saved
            variants stay synced across devices.
          </p>
          <Link
            href="/login?next=/wishlist"
            className="inline-flex items-center justify-center rounded-xl bg-obsidian px-6 py-3 text-sm font-bold text-pure hover:bg-obsidian/90"
          >
            Sign in with Google
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-obsidian">
          Saved Wishlist
        </h1>
        <p className="mt-1 text-sm text-muted">
          Exact product variants saved to your personal Dealo account.
        </p>
      </div>

      {wishlist.length === 0 ? (
        <div className="rounded-3xl border border-border bg-pure p-12 text-center space-y-3">
          <p className="font-display text-lg font-bold text-obsidian">
            Your wishlist is empty
          </p>
          <p className="text-sm text-muted">
            Save products while browsing to compare offers later or set price alerts.
          </p>
          <Link
            href="/search"
            className="inline-block rounded-xl bg-obsidian px-5 py-2.5 text-xs font-bold text-pure"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {wishlist.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-border bg-pure p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <img
                  src={item.imageUrl}
                  alt={item.productName}
                  className="h-20 w-20 rounded-xl bg-[#F9F9F6] p-2 object-contain shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald">
                    {item.brandName}
                  </p>
                  <Link
                    href={`/products/${item.productSlug}`}
                    className="font-display text-base font-bold text-obsidian hover:text-emerald line-clamp-2"
                  >
                    {item.productName}
                  </Link>
                  <p className="mt-0.5 text-xs text-muted">{item.variantName}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() =>
                    toggleWishlist({
                      productId: item.productId,
                      variantId: item.variantId,
                      productSlug: item.productSlug,
                      productName: item.productName,
                      variantName: item.variantName,
                      imageUrl: item.imageUrl,
                      brandName: item.brandName,
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
                <Link
                  href={`/products/${item.productSlug}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-obsidian hover:text-emerald"
                >
                  Check Offers
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
