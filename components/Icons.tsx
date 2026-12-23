const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d={d} /></svg>
);

export const Arrow = () => <Icon d="M2 8h11M9 4l4 4-4 4" />;
export const Download = () => <Icon d="M8 2v9M4 7.5L8 11.5l4-4M2.5 14h11" />;
export const Cross = () => <Icon d="M3 3l10 10M13 3L3 13" />;
