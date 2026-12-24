import { ButtonLink } from "@/components/ui/button-link";
import { Message } from "@/components/ui/message";

/** Temporary: keeps the navigation working until the real page is built. */
export function ComingSoon({ title }: { title: string }) {
  return (
    <div className="page-gutter py-24">
      <Message as="h1" title={title} text="Placeholder: this page hasn’t been built yet.">
        <ButtonLink href="/">Back to the homepage</ButtonLink>
      </Message>
    </div>
  );
}
