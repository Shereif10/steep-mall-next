import type { Content } from "@/lib/content";
import { Arrow } from "./Icons";

/* each level leads to the form, with its kind of space already chosen (data-k) */
export function Levels({ c }: { c: Content }) {
  const { title, list } = c.levels;
  return (
    <section id="spaces" aria-labelledby="t2">
      <div className="in">
        <div className="blk"><h2 id="t2">{title[0]}<b>{title[1]}</b></h2></div>
        <ul className="list" id="list">
          {list.map((s) => (
            <li key={s.k}>
              <a href="#contact" data-k={s.k}>
                <span className="mono">{s.l}</span>
                <span><h3>{s.t}</h3>{s.d && <p>{s.d}</p>}</span>
                <span className="arr"><Arrow /></span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
