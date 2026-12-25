"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import { Button } from "@/components/ui/button-link";
import { TextField } from "@/components/ui/text-field";
import { changeSession } from "./change-session";

export function SignInForm() {
  const router = useRouter();
  const [problem, setProblem] = useState("");
  const [isPending, startTransition] = useTransition();

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setProblem("");
    startTransition(async () => {
      const message = await changeSession("POST", { email: form.get("email"), password: form.get("password") });
      startTransition(() => (message ? setProblem(message) : router.replace("/manager")));
    });
  }

  return (
    // method="post" keeps the password out of the address bar if the form is sent before the page's script loads.
    <form method="post" onSubmit={signIn} className="flex max-w-md flex-col gap-5">
      <TextField label="Email" name="email" type="email" autoComplete="username" required />
      <TextField label="Password" name="password" type="password" autoComplete="current-password" required />
      <p role="alert" className="text-[17px] font-semibold text-crust empty:hidden">
        {problem}
      </p>
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
