import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const bebas = Bebas_Neue({
  variable: "--font-bebas",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "DJ DARYA — Dubai · International DJ · Open Format",
  description:
    "Official site of DJ Darya (Darya Alizadeh). Born and raised in the UAE, resident DJ in Dubai. Mixes, events and booking.",
  openGraph: {
    title: "DJ DARYA — Dubai",
    description: "International DJ · Open Format · Techno at heart.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#080808",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bebas.variable} ${inter.variable} antialiased`}>
      <body className="grain overflow-x-clip">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
