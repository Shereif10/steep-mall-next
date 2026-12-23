import type { Content } from "@/lib/content";
import { PLACES } from "@/lib/places";
import { Arrow } from "./Icons";

const MAP = "https://www.google.com/maps/place/STEEP+Mall/@30.0523299,30.9774558,17z/data=!3m1!4b1!4m6!3m5!1s0x145859eb50d4eadf:0x2b5d2e1e6e8d573c!8m2!3d30.0523299!4d30.9774558!16s%2Fg%2F11zzv7hdj7";

export function Location({ c }: { c: Content }) {
  const { title, text, facts, map } = c.location;
  return (
    <section id="location" className="ch" data-s="1" aria-labelledby="tlocation">
      <div className="blk">
        <h2 id="tlocation">{title[0]}<b>{title[1]}</b></h2>
        <p className="lede">{text}</p>
        <ul className="facts">
          {facts.map(([k, v]) => <li key={k}><span className="mono">{k}</span><b>{v}</b></li>)}
        </ul>
        <a className="go" href={MAP} target="_blank" rel="noopener">{map} <Arrow /></a>
      </div>
    </section>
  );
}

/* names that follow the map picture */
export function MapPlaces({ c }: { c: Content }) {
  return (
    <div id="pins" aria-hidden="true">
      {PLACES.map((p, i) => (
        <div key={i} className={p.home ? "dot home" : "dot"}><b /><span>{c.location.places[i]}</span></div>
      ))}
    </div>
  );
}
