import type { Content } from "@/lib/content";

export function Hero({ c }: { c: Content }) {
  const [a, b, d] = c.hero;
  return (
    <section id="hero" data-s="0" aria-labelledby="h1">
      <h1 id="h1"><span className="sr">{c.h1}</span></h1>
      <div className="sub">
        <p className="hl"><span>{a}</span> <b>{b}</b> <span>{d}</span></p>
      </div>
    </section>
  );
}
