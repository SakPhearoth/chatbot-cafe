"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button-link";
import { Field, inputStyle } from "@/components/ui/field";
import { FormResult } from "./form-result";
import { useSend } from "./use-send";

export function SignInForm() {
  const router = useRouter();
  const { sendChange, isPending, problem } = useSend();

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    sendChange("session", "POST", { email: form.get("email"), password: form.get("password") }, () =>
      router.replace("/manager"),
    );
  }

  return (
    // method="post" keeps the password out of the address bar if the form is sent before the page's script loads.
    <form method="post" onSubmit={signIn} className="flex max-w-md flex-col gap-5">
      <Field label="Email">
        <input className={inputStyle} name="email" type="email" autoComplete="username" required />
      </Field>
      <Field label="Password">
        <input className={inputStyle} name="password" type="password" autoComplete="current-password" required />
      </Field>
      <FormResult problem={problem?.message} />
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
