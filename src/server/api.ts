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

/** Wraps an endpoint: refuses changes sent by other websites, and keeps the details of a failure in the private log. */
export function endpoint<Rest extends unknown[]>(handler: (request: Request, ...rest: Rest) => Promise<Response>) {
  return async (request: Request, ...rest: Rest): Promise<Response> => {
    try {
      if (request.method !== "GET" && !isFromThisSite(request)) {
        return apiError("not_allowed", "This request came from another website.");
      }
      return await handler(request, ...rest);
    } catch (error) {
      console.error(error);
      return apiError("server_error", "Something went wrong on our side. Please try again.");
    }
  };
}

function isFromThisSite(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin !== null && URL.parse(origin)?.host === request.headers.get("host");
}
