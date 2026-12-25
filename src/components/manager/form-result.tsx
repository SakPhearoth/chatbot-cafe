/** What happened after pressing the button, read aloud by screen readers. */
export function FormResult({ problem, saved }: { problem?: string; saved?: string }) {
  return (
    <>
      <p role="alert" className="text-[17px] leading-normal font-semibold text-crust empty:hidden">
        {problem}
      </p>
      <p role="status" className="text-[17px] leading-normal font-semibold text-shutter empty:hidden">
        {saved}
      </p>
    </>
  );
}
