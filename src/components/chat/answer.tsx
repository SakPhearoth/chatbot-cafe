import Image from "next/image";
import Link from "next/link";
import { contact } from "@content/site";
import { drawings } from "@/components/site/item-card";
import { ButtonLink } from "@/components/ui/button-link";
import { Icon } from "@/components/ui/icon";
import type { ChatAnswer, ChatItem, ChatLink } from "@/shared/chat";
import { formatPrice } from "@/shared/menu";

type AnswerProps = Pick<ChatAnswer, "text" | "items" | "notice" | "links"> & { onLeave: () => void };

export function Answer({ text, items, notice, links, onLeave }: AnswerProps) {
  return (
    <>
      <p className="text-[17px] leading-normal">{text}</p>
      {items.map((item) => (
        <ItemLink key={item.slug} item={item} onClick={onLeave} />
      ))}
      {notice && <p className="rounded-photo border-2 border-crust px-4 py-3.5 text-[17px] leading-normal">{notice}</p>}
      <Links links={links} onLeave={onLeave} />
    </>
  );
}

function ItemLink({ item, onClick }: { item: ChatItem; onClick: () => void }) {
  const drawing = drawings[item.category];
  return (
    <Link
      href={`/menu#${item.category}`}
      onClick={onClick}
      className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-3.5 rounded-photo border border-line bg-paper p-2 transition duration-300 hover:border-crust"
    >
      {item.image ? (
        <Image src={item.image} alt="" width={72} height={72} className="size-18 rounded-sm object-cover" />
      ) : (
        <span className={`grid size-18 place-items-center rounded-sm ${drawing?.colors ?? "bg-line"}`}>
          <Icon name={drawing?.icon ?? "menu"} className="size-9" />
        </span>
      )}
      <span className="flex flex-col gap-0.5 text-[15px] leading-[1.35]">
        <span className="flex justify-between gap-2 text-[17px] font-semibold">
          <span>{item.name}</span>
          <span className="text-crust">{formatPrice(item.priceCents)}</span>
        </span>
        {item.description}
      </span>
    </Link>
  );
}

function Links({ links, onLeave }: { links: ChatLink[]; onLeave: () => void }) {
  if (links.length === 0) return null;
  const linkStyle = "inline-flex min-h-12 items-center px-3 text-[17px] font-semibold text-link";
  return (
    <div className="flex flex-wrap gap-2.5">
      {links.includes("menu") && (
        <ButtonLink href="/menu" variant="green" onClick={onLeave}>
          Menu
        </ButtonLink>
      )}
      {links.includes("faq") && (
        <Link href="/faq" onClick={onLeave} className={linkStyle}>
          FAQ
        </Link>
      )}
      {links.includes("email") && (
        <a href={`mailto:${contact.email}`} className={`${linkStyle} px-0`}>
          Email us
        </a>
      )}
    </div>
  );
}
