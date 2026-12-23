import { BASE } from "@/lib/base";
import type { Content } from "@/lib/content";
import { POINTS } from "@/lib/places";
import { Cross } from "./Icons";

export function Ridge({ c }: { c: Content }) {
  const { title, location, designedBy, developer } = c.ridge;
  return (
    <section id="ridge" className="ch" data-s="2" aria-labelledby="t1">
      <div className="blk">
        <div className="bi">
          <h2 id="t1">{title[0]}<b>{title[1]}</b></h2>
          <ul className="facts">
            <li><span className="mono">{location[0]}</span><b>{location[1]}</b></li>
            <li><span className="mono">{designedBy}</span><img className="by" src={`${BASE}/img/partners/adc-cream.webp`} alt="ADC Architecture and Design Consultants" width={465} height={520} /></li>
            <li><span className="mono">{developer[0]}</span><b>{developer[1]}</b></li>
          </ul>
        </div>
      </div>
    </section>
  );
}

/* points of light that follow the picture of the building, each with a card */
export function RidgePoints({ c }: { c: Content }) {
  return (
    <div id="dots">
      {POINTS.map((p, i) => {
        const { s, t, d } = c.points[i];
        return (
          <div className="dot" key={p.img}>
            <button type="button" className="hs" aria-expanded="false" aria-controls={`hs${i}`}><b /><span data-s={s}>{t}</span></button>
            <i id={`hs${i}`} role="region" aria-label={t}>
              <button type="button" className="x" aria-label={c.close}><Cross /></button>
              <img src={`${BASE}/img/${p.img}.webp`} alt="" width={1200} height={800} decoding="async" fetchPriority="low" />
              <strong>{t}</strong>
              <small>{d}</small>
            </i>
          </div>
        );
      })}
    </div>
  );
}
