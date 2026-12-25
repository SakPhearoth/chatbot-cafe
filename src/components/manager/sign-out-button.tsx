"use client";

import { useRouter } from "next/navigation";
import { FormResult } from "./form-result";
import { useSend } from "./use-send";

export function SignOutButton() {
  const router = useRouter();
  const { sendChange, isPending, problem } = useSend();

  return (
    <>
      <button
        type="button"
        disabled={isPending}
        onClick={() => sendChange("session", "DELETE", undefined, () => router.replace("/manager/sign-in"))}
        className="min-h-11 cursor-pointer text-[17px] font-medium text-link"
      >
        {isPending ? "Signing out…" : "Sign out"}
      </button>
      <FormResult problem={problem?.message} />
    </>
  );
}
