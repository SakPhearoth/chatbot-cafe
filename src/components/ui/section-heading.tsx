export function SectionHeading({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="font-display text-[clamp(36px,4vw,52px)] leading-[1.1] text-balance">
      {children}
    </h2>
  );
}
