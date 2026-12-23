import type { Content } from "@/lib/content";

export function Opening({ c }: { c: Content }) {
  const { label, date } = c.opening;
  return (
    <section id="opening" data-s="4" aria-labelledby="to">
      <p className="mono">{label}</p>
      <h2 id="to">{date[0]}<b>{date[1]}</b></h2>
    </section>
  );
}
