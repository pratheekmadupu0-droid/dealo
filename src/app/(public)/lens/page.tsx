import React from "react";
import { DealoLensClient } from "@/components/lens/DealoLensClient";
import { PageHeaderHero } from "@/components/ui/PageHeaderHero";

export const metadata = {
  title: "Dealo Lens — Visual Product Discovery",
  description:
    "Upload a product photograph to discover exact or visually similar catalog matches and compare verified Indian retail prices.",
};

export default function DealoLensPage() {
  return (
    <div className="bg-porcelain pb-20">
      <PageHeaderHero
        eyebrow="Dealo Lens · Visual Discovery"
        title="Discover Hardware"
        accentText="From Any Photo."
        description="Upload an image of electronics or consumer gear to separate exact verified catalog matches from visually similar alternatives."
      />

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <DealoLensClient />
      </div>
    </div>
  );
}
