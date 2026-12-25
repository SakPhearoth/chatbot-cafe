"use client";

import { useState, useTransition } from "react";
import { type Answer, type Problem, send } from "./send";

/** Sends one change at a time, and remembers how the last one went. */
export function useSend<T = undefined>() {
  const [isPending, startTransition] = useTransition();
  const [answer, setAnswer] = useState<Answer<T>>();
  const problem: Problem | undefined = answer && !answer.ok ? answer.problem : undefined;

  function sendChange(path: string, method: string, body?: object, onSaved?: (data: T) => void) {
    setAnswer(undefined);
    startTransition(async () => {
      const result = await send<T>(path, method, body);
      startTransition(() => {
        setAnswer(result);
        if (result.ok) onSaved?.(result.data);
      });
    });
  }

  return { sendChange, isPending, problem, isSaved: answer?.ok === true };
}
