"use client";

import { useRouter } from "next/navigation";
import type { ManagerItem } from "@/shared/manager-item";
import { FormResult } from "./form-result";
import { useSend } from "./use-send";

export function SoldOutButton({ item: { id, name, soldOutToday } }: { item: ManagerItem }) {
  const router = useRouter();
  const { sendChange, isPending, problem } = useSend<ManagerItem>();

  return (
    <>
      <button
        type="button"
        disabled={isPending}
        aria-label={soldOutToday ? `Back on sale: ${name}` : `Mark sold out: ${name}`}
        onClick={() => sendChange(`items/${id}`, "PATCH", { soldOutToday: !soldOutToday }, () => router.refresh())}
        className="min-h-11 cursor-pointer text-[17px] font-medium text-link disabled:opacity-60"
      >
        {isPending ? "Saving…" : soldOutToday ? "Back on sale" : "Mark sold out"}
      </button>
      <FormResult problem={problem?.message} />
    </>
  );
}
