"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Handshake, MapPin, Navigation, Phone, ShieldCheck, Store } from "lucide-react";

interface LocalStoreView {
  id: string;
  businessName: string;
  branchName: string;
  addressLine: string;
  city: string;
  state: string;
  pinCode: string;
  phone: string | null;
  openingHours: string | null;
  pickupAvailable: boolean;
  deliveryAvailable: boolean;
  reliability: number;
  description: string | null;
}

const SUPPORTED_CITIES = ["Hyderabad", "Bengaluru", "Mumbai", "Delhi", "Pune", "Chennai"];

export function LocalStoresClient() {
  const [city, setCity] = useState("Hyderabad");
  const [pin, setPin] = useState("");
  const [stores, setStores] = useState<LocalStoreView[]>([]);
  const [loading, setLoading] = useState(true);
  const [locationNote, setLocationNote] = useState<string | null>(null);

  async function fetchStores(targetCity: string, targetPin: string) {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (targetCity) qs.set("city", targetCity);
      if (targetPin) qs.set("pin", targetPin);
      const res = await fetch(`/api/local/stores?${qs.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setStores(json.stores || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/local/stores?city=Hyderabad").then(async (res) => {
      if (!active) return;
      if (res.ok) {
        const json = await res.json();
        setStores(json.stores || []);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  function handleGeoConsent() {
    if (!navigator.geolocation) {
      setLocationNote("Browser geolocation is unavailable.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocationNote(
          `Location permission granted (${pos.coords.latitude.toFixed(
            2
          )}, ${pos.coords.longitude.toFixed(2)}). Showing participating stores for ${city}.`
        );
      },
      () => {
        setLocationNote("Location permission declined. Filter manually by city or PIN.");
      }
    );
  }

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-border bg-pure p-6 space-y-4">
        <div className="grid gap-3 sm:grid-cols-4">
          <select
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              void fetchStores(e.target.value, pin);
            }}
            aria-label="Select city"
            className="rounded-xl border border-border bg-ivory px-3.5 py-2.5 text-sm font-semibold text-navy focus:border-violet focus:outline-none"
          >
            {SUPPORTED_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value="">All Cities</option>
          </select>

          <input
            type="text"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Filter by PIN (e.g. 500034)"
            className="rounded-xl border border-border bg-ivory px-3.5 py-2.5 text-sm font-mono focus:border-violet focus:outline-none"
          />

          <button
            type="button"
            onClick={() => fetchStores(city, pin)}
            className="rounded-xl bg-violet px-4 py-2.5 text-sm font-bold text-pure hover:bg-violet/90 cursor-pointer"
          >
            Find Local Stores
          </button>

          <button
            type="button"
            onClick={handleGeoConsent}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-ivory px-4 py-2.5 text-xs font-semibold text-navy hover:border-violet cursor-pointer"
          >
            <Navigation className="h-3.5 w-3.5 text-violet" />
            Use My Location
          </button>
        </div>

        {locationNote && (
          <p className="text-xs font-medium text-violet">{locationNote}</p>
        )}
      </div>

      {loading ? (
        <div className="rounded-3xl border border-border bg-pure p-10 text-center text-sm text-muted">
          Searching verified local stores...
        </div>
      ) : stores.length === 0 ? (
        <div className="rounded-3xl border border-border bg-pure p-10 text-center space-y-3">
          <p className="font-display text-lg font-bold text-navy">
            No approved local stores listed for {city || "this filter"} yet
          </p>
          <p className="text-xs text-muted max-w-md mx-auto">
            Dealo Local launches with verified Hyderabad stores and expands continuously.
            Local retailers can join via Dealo Business.
          </p>
          <Link
            href="/business"
            className="inline-block rounded-xl bg-violet px-5 py-2.5 text-xs font-bold text-pure"
          >
            Register Store in Dealo Business
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {stores.map((s) => (
            <div
              key={s.id}
              className="rounded-3xl border border-border bg-pure p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-savings/10 px-2.5 py-0.5 text-[11px] font-bold text-savings">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified Store · {s.reliability.toFixed(1)}/5
                  </span>
                  <h2 className="mt-2 font-display text-xl font-bold text-navy">
                    {s.businessName}
                  </h2>
                  <p className="text-xs font-semibold text-violet">{s.branchName}</p>
                </div>
                <Store className="h-6 w-6 text-muted shrink-0" />
              </div>

              {s.description && <p className="text-xs text-muted">{s.description}</p>}

              <div className="space-y-1.5 text-xs text-navy">
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-violet shrink-0" />
                  {s.addressLine}, {s.city}, {s.state} — {s.pinCode}
                </p>
                {s.phone && (
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-violet shrink-0" />
                    {s.phone}
                  </p>
                )}
                {s.openingHours && (
                  <p className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-violet shrink-0" />
                    {s.openingHours}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <div className="flex gap-2 text-[11px] font-semibold">
                  {s.pickupAvailable && (
                    <span className="rounded-lg bg-ivory px-2.5 py-1 text-navy">
                      Same-Day Pickup
                    </span>
                  )}
                  {s.deliveryAvailable && (
                    <span className="rounded-lg bg-ivory px-2.5 py-1 text-navy">
                      Local Delivery
                    </span>
                  )}
                </div>

                <Link
                  href={`/connect?city=${encodeURIComponent(s.city)}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-violet px-4 py-2 text-xs font-bold text-pure hover:bg-violet/90"
                >
                  <Handshake className="h-3.5 w-3.5" />
                  Request Deal
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
