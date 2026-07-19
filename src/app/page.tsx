import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { About } from "@/components/About";
import { Focus } from "@/components/Focus";
import { Feed } from "@/components/Feed";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <About />
        <Focus />
        <Feed />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
