export const inputStyle = "min-h-13 w-full rounded-photo border-2 border-muted bg-paper px-4 text-lg font-normal";

type FieldProps = { label: string; hint?: string; problem?: string; children: React.ReactNode };

/** A label around one input, with help before it and any problem after it. */
export function Field({ label, hint, problem, children }: FieldProps) {
  return (
    <label className="flex flex-col gap-2 text-[17px] font-semibold">
      {label}
      {hint && <span className="text-base leading-normal font-normal text-muted">{hint}</span>}
      {children}
      {problem && <span className="text-crust">{problem}</span>}
    </label>
  );
}

/** Several checkboxes under one title. Read them with FormData.getAll(name). */
export function CheckboxGroup({
  label,
  hint,
  name,
  options,
  selected,
}: {
  label: string;
  hint?: string;
  name: string;
  options: readonly string[];
  selected: string[];
}) {
  return (
    <fieldset>
      <legend className="text-[17px] font-semibold">{label}</legend>
      {hint && <p className="mt-2 leading-normal text-muted">{hint}</p>}
      <div className="mt-2 flex flex-wrap gap-x-6">
        {options.map((option) => (
          <Checkbox key={option} label={option} name={name} value={option} defaultChecked={selected.includes(option)} />
        ))}
      </div>
    </fieldset>
  );
}

export function Checkbox({ label, ...props }: React.ComponentProps<"input"> & { label: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[17px]">
      <input type="checkbox" className="size-5 flex-none accent-shutter" {...props} />
      {label}
    </label>
  );
}
