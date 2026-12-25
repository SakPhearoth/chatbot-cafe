import type { ComponentProps } from "react";

export function TextField({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="flex flex-col gap-2 text-[17px] font-semibold">
      {label}
      <input className="min-h-13 rounded-photo border-2 border-muted bg-paper px-4 text-lg font-normal" {...props} />
    </label>
  );
}
