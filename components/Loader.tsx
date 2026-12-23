import type { Content } from "@/lib/content";

/* whatever goes wrong, the page never stays shut */
const failsafe = "setTimeout(function(){document.documentElement.classList.remove('js');document.getElementById('climb').classList.add('out')},60000)";

/* the ridge line is drawn by the experience */
const Line = ({ name }: { name: string }) => (
  <svg className={name} viewBox="0 0 1000 1000" preserveAspectRatio="none"><path /></svg>
);

export function Loader({ c }: { c: Content }) {
  return (
    <>
      <div id="climb" role="progressbar" aria-label={c.loading} aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} suppressHydrationWarning>
        <div className="mark" />
        <div className="hill" aria-hidden="true">
          <Line name="way" />
          <Line name="done" />
          <div className="pt"><b>0</b></div>
        </div>
        <p className="mono say0">{c.climbing}</p>
      </div>
      <noscript><style>{"#climb{display:none}html.js header,html.js #smooth-wrapper{visibility:visible!important}"}</style></noscript>
      <script dangerouslySetInnerHTML={{ __html: failsafe }} />
    </>
  );
}
