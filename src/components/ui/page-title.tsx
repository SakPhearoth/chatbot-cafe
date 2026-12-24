export function PageTitle({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="page-gutter pt-5 pb-3 font-display text-[clamp(44px,6vw,80px)] leading-[1.05] md:pt-14 md:pb-4">
      {children}
    </h1>
  );
}
