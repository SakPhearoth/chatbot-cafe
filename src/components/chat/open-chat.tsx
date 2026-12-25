"use client";

import type { ComponentProps } from "react";

export const chatId = "chat";

/** Opens the chat: over the whole screen on a phone, in the corner beside the page on a laptop. */
function openChat() {
  const chat = document.querySelector<HTMLDialogElement>(`#${chatId}`);
  if (!chat || chat.open) return;
  if (matchMedia("(min-width: 768px)").matches) {
    chat.show();
    chat.querySelector("input")?.focus();
  } else chat.showModal();
}

export function OpenChat(props: ComponentProps<"button">) {
  return <button type="button" aria-haspopup="dialog" onClick={openChat} {...props} />;
}
