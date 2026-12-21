import React from "react";
import Script from "next/script";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PublicMainWrapper } from "@/components/layout/PublicMainWrapper";
import { IntroProvider } from "@/components/intro/IntroContext";
import { CinematicIntro } from "@/components/intro/CinematicIntro";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const cuelinksPubId = process.env.CUELINKS_PUB_ID?.trim();
  const cuelinksApproved =
    process.env.CUELINKS_WEBSITE_APPROVED?.trim().toLowerCase() === "true";

  return (
    <IntroProvider>
      <CinematicIntro />
      <Navbar />
      <PublicMainWrapper>{children}</PublicMainWrapper>
      <Footer />
      {cuelinksApproved && cuelinksPubId && (
        <Script
          id="cuelinks-integration"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `var cId = '${cuelinksPubId.replace(/[^a-zA-Z0-9_-]/g, "")}'; (function(d, t) { var s = document.createElement('script'); s.type = 'text/javascript'; s.async = true; s.src = 'https://cdn0.cuelinks.com/js/cuelinksv2.js'; document.getElementsByTagName('body')[0].appendChild(s); }(document, 'script'));`,
          }}
        />
      )}
    </IntroProvider>
  );
}
