import { BASE } from "@/lib/base";
import type { Content } from "@/lib/content";

export function Footer({ c }: { c: Content }) {
  return (
    <footer>
      <div className="ft">
        <img src={`${BASE}/img/logoA-cream.png`} alt="Steep, by CIVILIA Developments" />
        <div><p className="tag">{c.footer[0]}<span>{c.footer[1]}</span></p></div>
      </div>
    </footer>
  );
}
