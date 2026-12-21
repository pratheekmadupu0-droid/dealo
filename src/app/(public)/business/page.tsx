import React from "react";
import { Building2, CheckCircle2, Handshake, LineChart, ShieldCheck } from "lucide-react";
import { BusinessPortalClient } from "@/components/business/BusinessPortalClient";
import { PageHeaderHero } from "@/components/ui/PageHeaderHero";
import { CinematicReveal } from "@/components/ui/CinematicReveal";

export const metadata = {
  title: "Dealo Business — Enterprise Merchant Partner Platform",
  description:
    "Partner with Dealo. Quote verified buyers on Dealo Connect, synchronize authorized catalogs, and run transparent CPC or commission campaigns.",
};

export default function BusinessPage() {
  return (
    <div className="bg-porcelain pb-20">
      <PageHeaderHero
        eyebrow="Dealo Business · Merchant & Brand Network"
        title="Convert High-Intent"
        accentText="Indian Shoppers."
        description="Onboard your retail business, answer real-time Dealo Connect budget requests with binding quotations, sync XML/CSV feeds, and monitor every referral click and invoice transparently."
        rightSlot={
          <div className="rounded-2xl border border-pure/15 bg-pure/5 p-5 text-pure space-y-2 max-w-xs">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-lavender">
              <ShieldCheck className="h-4 w-4 text-savings" />
              Verified Merchants Only
            </span>
            <p className="text-xs leading-relaxed text-porcelain/75">
              Zero automated surprise billing. CPC, CPA, and sponsored placements require
              explicit campaign approval and agreement.
            </p>
          </div>
        }
      />

      {/* Enterprise Partnership Architecture Overview */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <CinematicReveal>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                icon: Handshake,
                title: "Dealo Connect Reverse Quotes",
                desc: "Receive verified buyer requests filtered by city and PIN code. Compete transparently on warranty, delivery speed, and total price.",
              },
              {
                icon: LineChart,
                title: "Contracted CPC & Commission",
                desc: "Choose Cost-Per-Click referrals or sales-based commission models with capped daily budgets and real click fraud audit trails.",
              },
              {
                icon: CheckCircle2,
                title: "Catalog & Local Pickup Sync",
                desc: "Expose in-stock store inventory to Hyderabad and Pan-India shoppers comparing online prices with same-day local pickup.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-3xl border border-border bg-pure p-6 space-y-2.5"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-violet/10 text-violet">
                  <item.icon className="h-5 w-5" />
                </span>
                <h2 className="font-display text-base font-bold text-obsidian">
                  {item.title}
                </h2>
                <p className="text-xs leading-relaxed text-muted">{item.desc}</p>
              </div>
            ))}
          </div>
        </CinematicReveal>
      </section>

      {/* Operational Merchant Workspace */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-obsidian">
          <Building2 className="h-4 w-4 text-violet" />
          Merchant Onboarding &amp; Live Operational Dashboard
        </div>
        <BusinessPortalClient />
      </section>
    </div>
  );
}
