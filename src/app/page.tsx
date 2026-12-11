import { Preloader } from "@/components/Preloader";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/hero/Hero";
import { About } from "@/components/sections/About";
import { Music } from "@/components/sections/Music";
import { Events } from "@/components/sections/Events";
import { Gallery } from "@/components/sections/Gallery";
import { Booking } from "@/components/sections/Booking";
import { Footer } from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:bg-crimson focus:px-4 focus:py-2 focus:text-bone"
      >
        Skip to content
      </a>
      <Preloader />
      <Nav />
      <main>
        <Hero />
        <About />
        <Music />
        <Events />
        <Gallery />
        <Booking />
      </main>
      <Footer />
    </>
  );
}
