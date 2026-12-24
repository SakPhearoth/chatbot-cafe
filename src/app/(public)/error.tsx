"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button-link";
import { Message } from "@/components/ui/message";

export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <div className="page-gutter py-24">
      <Message as="h1" title="Something went wrong" text="This page didn’t load properly. Please try again.">
        <Button onClick={retry}>Try again</Button>
      </Message>
    </div>
  );
}
