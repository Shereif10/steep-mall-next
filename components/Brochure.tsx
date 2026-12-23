import { BASE } from "@/lib/base";
import type { Content } from "@/lib/content";
import { Download } from "./Icons";

export function Brochure({ c }: { c: Content }) {
  const { title, text, cover, download } = c.brochure;
  return (
    <section id="brochure" aria-labelledby="tb">
      <div className="bro">
        <img className="cover" src={`${BASE}/img/brochure-cover.webp`} alt={cover} width={1500} height={1060} decoding="async" />
        <div className="blk-in">
          <h2 id="tb">{title[0]}<b>{title[1]}</b></h2>
          <p className="lede">{text}</p>
          <a className="go solid" href={`${BASE}/files/steep-mall-brochure.pdf`} download="Steep-Mall-Brochure.pdf">{download} <Download /></a>
        </div>
      </div>
    </section>
  );
}
