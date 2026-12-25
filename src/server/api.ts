import "server-only";

const statuses = {
  invalid_input: 400,
  not_signed_in: 401,
  not_allowed: 403,
  not_found: 404,
  too_many_requests: 429,
  server_error: 500,
  assistant_unavailable: 503,
};

/** Every endpoint reports errors in this shape. */
export function apiError(code: keyof typeof statuses, message: string, fields?: Record<string, string[]>): Response {
  return Response.json({ error: { code, message, fields } }, { status: statuses[code] });
}

/** Far more than any form or question on the site needs. */
const maxBodyBytes = 100_000;

/** Wraps an endpoint: refuses changes sent by other websites, stops reading oversized requests, and keeps the details of a failure in the private log. */
export function endpoint<Rest extends unknown[]>(handler: (request: Request, ...rest: Rest) => Promise<Response>) {
  return async (request: Request, ...rest: Rest): Promise<Response> => {
    try {
      if (request.method !== "GET" && !isFromThisSite(request)) {
        return apiError("not_allowed", "This request came from another website.");
      }
      return await handler(limitBody(request), ...rest);
    } catch (error) {
      console.error(error);
      return apiError("server_error", "Something went wrong on our side. Please try again.");
    }
  };
}

/** Reading a longer body fails, which every endpoint already treats as invalid input. */
function limitBody(request: Request): Request {
  if (!request.body) return request;
  let size = 0;
  const limit = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      size += chunk.byteLength;
      if (size > maxBodyBytes) controller.error(new Error("The request is too large."));
      else controller.enqueue(chunk);
    },
  });
  const init = { method: request.method, headers: request.headers, body: request.body.pipeThrough(limit), duplex: "half" };
  return new Request(request.url, init);
}

function isFromThisSite(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin !== null && URL.parse(origin)?.host === request.headers.get("host");
}
