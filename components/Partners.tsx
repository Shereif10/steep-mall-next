import { BASE } from "@/lib/base";
import type { Content } from "@/lib/content";

type Logo = { file: string; alt: string; w: number; h: number; small?: boolean };

const PROJECT: Logo[] = [
  { file: "adc", alt: "ADC Architecture and Design Consultants", w: 465, h: 520 },
  { file: "asset-pillar", alt: "Asset Pillar, development and property management", w: 900, h: 470 },
  { file: "healthy-care", alt: "Healthy Care Medical Group", w: 669, h: 520 },
  { file: "espaces", alt: "E.Spaces", w: 900, h: 268 },
];
const FNB: Logo[] = [
  { file: "nagoya", alt: "Nagoya Sushi Bar", w: 569, h: 520 },
  { file: "ember", alt: "Ember", w: 900, h: 172, small: true },
];

const Logos = ({ logos, className }: { logos: Logo[]; className: string }) => (
  <ul className={className}>
    {logos.map((l) => (
      <li key={l.file}>
        <img className={l.small ? "cr em" : "cr"} src={`${BASE}/img/partners/${l.file}-cream.webp`} alt={l.alt} width={l.w} height={l.h} decoding="async" />
      </li>
    ))}
  </ul>
);

export function Partners({ c }: { c: Content }) {
  const { label, project, fnb } = c.partners;
  return (
    <section id="partners" data-s="3" aria-label={label}>
      <div className="pg">
        <div><h3>{project[0]}<b>{project[1]}</b></h3><Logos logos={PROJECT} className="logos" /></div>
        <div><h3>{fnb[0]}<b>{fnb[1]}</b></h3><Logos logos={FNB} className="logos two-up" /></div>
      </div>
    </section>
  );
}
