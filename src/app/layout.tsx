import type { Metadata } from "next";
import { Manrope, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "Dealo — Great deals aren't found. They're made.",
    template: "%s | Dealo",
  },
  description:
    "The Art of the Deal. Compare smarter, calculate TruePrice, negotiate directly with verified Indian merchants through Dealo Connect, and shop with confidence.",
  openGraph: {
    title: "Dealo — Great deals aren't found. They're made.",
    description:
      "Compare smarter. Negotiate better. Shop with confidence across India's verified online and local retailers.",
    type: "website",
    locale: "en_IN",
    siteName: "Dealo",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      className={`${manrope.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-porcelain text-obsidian selection:bg-violet selection:text-pure">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
