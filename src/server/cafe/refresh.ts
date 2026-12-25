import "server-only";
import { revalidateTag } from "next/cache";
import { after } from "next/server";
import { cafeDataTag } from "@/server/db/read";

const publicPages = ["/", "/menu", "/faq"];

/**
 * Updates the public pages after a save. "max" keeps the last good copy until a new one is ready,
 * so visitors never see an error if the database stops answering. Visiting the pages starts the update.
 */
export function refreshSite(request: Request) {
  revalidateTag(cafeDataTag, "max");
  after(() => Promise.allSettled(publicPages.map((page) => fetch(new URL(page, request.headers.get("origin") ?? request.url)))));
}
