import type { Content } from "@/lib/content";
import { ContactForm } from "./ContactForm";

export function Contact({ c }: { c: Content }) {
  const { title, text } = c.contact;
  return (
    <section id="contact" aria-labelledby="t6">
      <div className="ct">
        <div className="blk-in">
          <h2 id="t6">{title[0]}<b>{title[1]}</b> <span className="sub2">{text}</span></h2>
          <a className="big" href="tel:17703">17703</a>
          <p className="mono" lang="en" dir="ltr">civiliadevelopments.com</p>
        </div>
        <ContactForm c={c.contact} />
      </div>
    </section>
  );
}
