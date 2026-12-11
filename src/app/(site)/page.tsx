import { Preloader } from "@/components/Preloader";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/hero/Hero";
import { About } from "@/components/sections/About";
import { Music } from "@/components/sections/Music";
import { Events } from "@/components/sections/Events";
import { Gallery } from "@/components/sections/Gallery";
import { Connect } from "@/components/sections/Connect";
import { Booking } from "@/components/sections/Booking";
import { Footer } from "@/components/sections/Footer";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { Ticker } from "@/components/ui/Ticker";
import { BeatHeadphones } from "@/components/sound/BeatHeadphones";
import { getCms } from "@/lib/cms/data";
import { getInstagramPosts } from "@/lib/instagram";
import { jsonLd } from "@/lib/seo";

export default async function Home() {
  const [{ items, settings }, igPosts] = await Promise.all([getCms(), getInstagramPosts()]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(items, settings.whatsapp) }} />
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:bg-crimson focus:px-4 focus:py-2 focus:text-bone"
      >
        Skip to content
      </a>
      <Preloader />
      <ScrollProgress />
      <Nav />
      <main>
        <Hero />
        <About />
        <Music songs={items.filter((i) => i.kind === "song")} />
        <Events events={items.filter((i) => i.kind === "event")} />
        <Gallery items={items.filter((i) => i.kind !== "song")} igPosts={igPosts} />
        <Ticker />
        <Connect settings={settings} />
        <Booking settings={settings} />
      </main>
      <Footer settings={settings} />
      <BeatHeadphones />
    </>
  );
}
