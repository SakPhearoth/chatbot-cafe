export type Problem = { message: string; fields: Record<string, string[] | undefined> };
export type Answer<T> = { ok: true; data: T } | { ok: false; problem: Problem };

/** Sends a change to the manager's part of the site, and turns any failure into a message to show. */
export async function send<T = undefined>(path: string, method: string, body?: object): Promise<Answer<T>> {
  const unreachable = "We couldn’t reach the site. Check your connection and try again.";
  try {
    const response = await fetch(`/api/manager/${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
    if (response.ok) return { ok: true, data: response.status === 204 ? undefined : await response.json() };
    const { error }: { error?: Partial<Problem> } = await response.json();
    return { ok: false, problem: { message: error?.message ?? unreachable, fields: error?.fields ?? {} } };
  } catch {
    return { ok: false, problem: { message: unreachable, fields: {} } };
  }
}
