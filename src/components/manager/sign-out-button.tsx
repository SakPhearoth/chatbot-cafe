"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button-link";
import { changeSession } from "./change-session";

export function SignOutButton() {
  const router = useRouter();
  const [problem, setProblem] = useState("");
  const [isPending, startTransition] = useTransition();

  function signOut() {
    setProblem("");
    startTransition(async () => {
      const message = await changeSession("DELETE");
      startTransition(() => (message ? setProblem(message) : router.replace("/manager/sign-in")));
    });
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <Button variant="green" onClick={signOut} disabled={isPending}>
        {isPending ? "Signing out…" : "Sign out"}
      </Button>
      <p role="alert" className="text-[17px] font-semibold text-crust empty:hidden">
        {problem}
      </p>
    </div>
  );
}
