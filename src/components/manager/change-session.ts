/** Signs in (POST) or out (DELETE). Returns what went wrong, or nothing when it worked. */
export async function changeSession(method: "POST" | "DELETE", body?: object): Promise<string | undefined> {
  const fallback = "We couldn’t reach the site. Check your connection and try again.";
  try {
    const response = await fetch("/api/manager/session", {
      method,
      headers: { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
    if (response.ok) return undefined;
    const answer: { error?: { message?: string } } = await response.json();
    return answer.error?.message ?? fallback;
  } catch {
    return fallback;
  }
}
