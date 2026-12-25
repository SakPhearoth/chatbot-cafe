"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { chatMessages, suggestedQuestions } from "@content/chatbot-messages";
import { Icon } from "@/components/ui/icon";
import { type ChatAnswer, type ChatRequest, maxEarlierMessages, maxMessageLength, maxQuestionLength } from "@/shared/chat";
import { Answer } from "./answer";
import { chatId, OpenChat } from "./open-chat";

type Entry =
  | { from: "visitor"; text: string }
  | ({ from: "assistant"; failed?: boolean } & Pick<ChatAnswer, "text" | "items" | "notice" | "links"> & { status?: ChatAnswer["status"] });

const [, coldDrink = ""] = suggestedQuestions;

export function Chat() {
  const dialog = useRef<HTMLDialogElement>(null);
  const messages = useRef<HTMLDivElement>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const isWaiting = entries.at(-1)?.from === "visitor";
  const lastEntry = entries.at(-1);

  useEffect(() => {
    messages.current?.scrollTo({ top: messages.current.scrollHeight });
  }, [entries]);

  async function ask(question: string) {
    if (isWaiting) return;
    const asked: Entry[] = [...entries, { from: "visitor", text: question }];
    setEntries(asked);
    const answer = await requestAnswer(question, entries);
    // "Ask something else" may have cleared the chat in the meantime.
    setEntries((current) => (current === asked ? [...asked, answer] : current));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = String(new FormData(event.currentTarget).get("question")).trim();
    if (!question || isWaiting) return;
    event.currentTarget.reset();
    void ask(question);
  }

  /** On a phone the chat covers the page, so it has to close before a link can show anything. */
  function leave() {
    if (dialog.current?.matches(":modal")) dialog.current.close();
  }

  return (
    <>
      <OpenChat className="fixed right-7 bottom-7 z-10 hidden min-h-15 cursor-pointer items-center gap-3 rounded-full border-2 border-milk bg-shutter pr-6.5 pl-5.5 text-lg font-semibold text-paper transition duration-300 hover:brightness-110 active:scale-[.98] md:flex">
        <Icon name="chat" />
        Ask Cozy Bun
      </OpenChat>

      <dialog
        ref={dialog}
        id={chatId}
        aria-labelledby="chat-title"
        onKeyDown={(event) => event.key === "Escape" && dialog.current?.close()}
        className="fixed inset-0 z-20 m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-hidden bg-milk text-ink open:flex md:top-auto md:right-7 md:bottom-7 md:left-auto md:h-[min(640px,100dvh-56px)] md:w-97.5 md:rounded-[14px] md:border md:border-line md:shadow-xl"
      >
        <div className="on-dark flex items-center justify-between gap-3 bg-shutter py-3.5 pr-2.5 pl-5 text-paper">
          <div>
            <h2 id="chat-title" className="font-display text-[22px] leading-tight">
              Ask Cozy Bun
            </h2>
            <p className="mt-0.5 text-[15px] leading-snug">AI assistant</p>
          </div>
          <button
            type="button"
            aria-label="Close chat"
            onClick={() => dialog.current?.close()}
            className="grid size-11 cursor-pointer place-items-center focus-visible:-outline-offset-3"
          >
            <Icon name="close" className="size-5.5" />
          </button>
        </div>

        <div ref={messages} role="log" aria-label="Conversation" className="flex min-h-0 flex-1 flex-col items-stretch gap-3.5 overflow-y-auto overscroll-contain px-5 py-5.5">
          <p className="text-[17px] leading-normal">{chatMessages.greeting}</p>
          {entries.length === 0 && suggestedQuestions.map((question) => <Suggestion key={question} text={question} onAsk={ask} />)}
          {entries.map((entry, index) =>
            entry.from === "visitor" ? (
              <p key={index} className="max-w-[84%] self-end rounded-[18px] rounded-br-sm bg-custard px-4 py-2.75 text-[17px] leading-[1.45] wrap-anywhere">
                {entry.text}
              </p>
            ) : (
              <Answer key={index} {...entry} onLeave={leave} />
            ),
          )}
          {isWaiting && <p className="animate-pulse text-[17px] text-muted">Looking that up…</p>}
          {lastEntry?.from === "assistant" && lastEntry.status === "off_topic" && <Suggestion text={coldDrink} onAsk={ask} />}
          {lastEntry?.from === "assistant" && <Suggestion text="Ask something else" onAsk={() => setEntries([])} />}
        </div>

        <form onSubmit={submit} className="border-t border-line bg-paper px-4 pt-3.5 pb-[max(14px,env(safe-area-inset-bottom))]">
          <div className="flex gap-2">
            <input
              name="question"
              aria-label="Your question"
              placeholder="Ask about the menu or a visit"
              maxLength={maxQuestionLength}
              autoComplete="off"
              enterKeyHint="send"
              className="h-12 min-w-0 flex-1 rounded-full border-2 border-muted bg-paper px-4.5 placeholder:text-muted"
            />
            <button
              type="submit"
              aria-label="Send"
              aria-disabled={isWaiting}
              className="grid size-12 flex-none cursor-pointer place-items-center rounded-full bg-shutter text-paper transition duration-300 hover:brightness-110 aria-disabled:cursor-default aria-disabled:opacity-60"
            >
              <Icon name="send" className="size-5.5" />
            </button>
          </div>
          <p className="mt-3.5 px-2 text-center text-sm leading-snug text-balance text-muted">This AI assistant is still learning and may occasionally give incomplete or inaccurate answers.</p>
        </form>
      </dialog>
    </>
  );
}

function Suggestion({ text, onAsk }: { text: string; onAsk: (question: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onAsk(text)}
      className="min-h-11.5 cursor-pointer self-start rounded-[23px] border-2 border-shutter px-4.5 py-2 text-left leading-snug font-semibold text-shutter transition duration-300 hover:bg-shutter hover:text-paper"
    >
      {text}
    </button>
  );
}

async function requestAnswer(question: string, entries: Entry[]): Promise<Entry> {
  const said = entries.filter((entry) => entry.from === "visitor" || !entry.failed);
  const lastItems = said.findLast((entry) => entry.from === "assistant" && entry.items.length > 0);
  const body: ChatRequest = {
    question,
    history: said.slice(-maxEarlierMessages).map(({ from, text }) => ({ from, text: text.slice(0, maxMessageLength) })),
    lastItems: lastItems?.from === "assistant" ? lastItems.items.map(({ slug }) => slug) : [],
  };
  const failed = (text: string): Entry => ({ from: "assistant", failed: true, text, items: [], notice: null, links: ["menu", "faq"] });
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (response.ok) {
      const answer: ChatAnswer = await response.json();
      return { from: "assistant", ...answer };
    }
    const { error }: { error?: { message?: string } } = await response.json();
    return failed(error?.message ?? chatMessages.unavailable);
  } catch {
    return failed(chatMessages.unavailable);
  }
}
