import { Brochure } from "@/components/Brochure";
import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Levels } from "@/components/Levels";
import { Loader } from "@/components/Loader";
import { Location, MapPlaces } from "@/components/Location";
import { Opening } from "@/components/Opening";
import { Partners } from "@/components/Partners";
import { Ridge, RidgePoints } from "@/components/Ridge";
import { content, type Lang } from "@/lib/content";

/* a stretch of soft cloud before a chapter: the background changes picture behind it */
const Veil = () => <div className="veil" aria-hidden="true" />;

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const c = content[lang];
  return (
    <>
      <a className="skip" href="#location">{c.skip}</a>
      <Loader c={c} />
      <div id="bg" aria-hidden="true" />
      <RidgePoints c={c} />
      <MapPlaces c={c} />
      <div id="bar" aria-hidden="true" />
      <Header c={c} lang={lang} />
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <main>
            <Hero c={c} />
            <Veil />
            <Location c={c} />
            <Veil />
            <Ridge c={c} />
            <Veil />
            <Partners c={c} />
            <Levels c={c} />
            <Brochure c={c} />
            <Veil />
            <Opening c={c} />
            <Contact c={c} />
          </main>
          <Footer c={c} />
        </div>
      </div>
      <Experience />
    </>
  );
}
