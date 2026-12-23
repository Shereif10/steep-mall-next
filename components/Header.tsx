import { BASE } from "@/lib/base";
import type { Content, Lang } from "@/lib/content";

export function Header({ c, lang }: { c: Content; lang: Lang }) {
  const other = lang === "en" ? "ar" : "en";
  return (
    <header id="top">
      <a className="logo" href="#hero" aria-label={c.toTop} />
      {/* a full page load on purpose: the background and the scroll start again from the top */}
      <a className="lng" href={`${BASE}/${other}`} lang={other}>{c.otherLang}</a>
      <a className="hot" href="tel:17703">{c.call}</a>
    </header>
  );
}
