import type { FaqGroup } from "@content/faq";
import { Icon } from "@/components/ui/icon";
import { SectionHeading } from "@/components/ui/section-heading";

export function FaqSection({ slug, name, questions }: FaqGroup) {
  return (
    <section
      aria-labelledby={`${slug}-heading`}
      className="page-gutter grid items-start gap-x-10 gap-y-5 pt-6 pb-10 md:grid-cols-[1fr_1.7fr] lg:gap-x-18 lg:pb-16"
    >
      <div className="reveal">
        <SectionHeading id={`${slug}-heading`}>{name}</SectionHeading>
      </div>
      <ul className="reveal border-b border-line">
        {questions.map(({ question, answer }) => (
          <li key={question} className="border-t border-line">
            <details className="group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-5 py-4 transition-colors duration-300 hover:text-crust focus-visible:-outline-offset-3 [&::-webkit-details-marker]:hidden">
                <h3 className="text-[19px] leading-[1.35] font-semibold">{question}</h3>
                <span className="flex-none text-crust transition-transform duration-300 group-open:rotate-180">
                  <Icon name="down" />
                </span>
              </summary>
              <p className="max-w-160 pb-5 text-lg leading-[1.6]">{answer}</p>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
