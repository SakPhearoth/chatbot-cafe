import { ButtonLink } from "@/components/ui/button-link";
import { Message } from "@/components/ui/message";

export default function NotFound() {
  return (
    <main className="page-gutter py-24">
      <Message as="h1" title="We can’t find that page" text="The link may be old or mistyped.">
        <ButtonLink href="/">Go to the homepage</ButtonLink>
      </Message>
    </main>
  );
}
