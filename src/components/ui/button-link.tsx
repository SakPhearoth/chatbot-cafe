import Link from "next/link";
import type { ComponentProps } from "react";

const base =
  "inline-flex min-h-13 cursor-pointer items-center justify-center rounded-full border-2 px-6.5 text-[17px] font-semibold transition duration-300 active:scale-[.98] disabled:cursor-default disabled:opacity-60";

const variants = {
  main: "border-custard bg-custard text-ink hover:brightness-95",
  green: "border-shutter bg-shutter text-paper hover:brightness-110",
  outline: "border-milk text-milk hover:bg-milk/15",
};

type Variant = { variant?: keyof typeof variants };

export function ButtonLink({ variant = "main", className = "", ...props }: ComponentProps<typeof Link> & Variant) {
  return <Link className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function Button({ variant = "main", className = "", ...props }: ComponentProps<"button"> & Variant) {
  return <button type="button" className={`${base} ${variants[variant]} ${className}`} {...props} />;
}
