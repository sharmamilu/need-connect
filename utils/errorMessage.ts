// Turns any error (axios, fetch, thrown Error) into a sentence a user can act
// on. Screens never see status codes, "Request failed with status code 400",
// stack traces or raw JSON bodies.

const STATUS_MESSAGES: Record<number, string> = {
  400: "Something in your request wasn't right. Please check and try again.",
  401: "Your session has ended. Please log in again.",
  403: "You don't have permission to do that.",
  404: "We couldn't find what you were looking for.",
  408: "The server took too long to respond. Please try again.",
  409: "That already exists.",
  413: "That file is too large. Please choose a smaller image.",
  415: "That file type isn't supported. Please use a JPG, PNG or WebP image.",
  429: "Too many attempts. Please wait a few minutes and try again.",
};

const SERVER_TROUBLE =
  "Something went wrong on our side. Please try again in a moment.";
export const OFFLINE_MESSAGE =
  "Can't reach the server. Check your connection and try again.";
export const TIMEOUT_MESSAGE =
  "The server took too long to respond. Please try again.";

export const messageForStatus = (status?: number): string | undefined => {
  if (!status) return undefined;
  if (STATUS_MESSAGES[status]) return STATUS_MESSAGES[status];
  if (status >= 500) return SERVER_TROUBLE;
  return undefined;
};

// Text that is not meant for users: codes, HTTP jargon, stack traces, JSON
// or HTML bodies.
const looksTechnical = (text: string): boolean =>
  /status code \d{3}|request failed|network error|^\s*[{[<]|\bat \w+ \(|ECONN|ETIMEDOUT|ENOTFOUND|undefined|null is not|cannot read prop|is not a function|E11000|Cast to ObjectId|buffering timed out|\b[A-Z][a-zA-Z]+Error\b/i.test(
    text,
  ) || /\b[1-5]\d{2}\s*-\s/.test(text);

const readServerMessage = (data: unknown): string | undefined => {
  if (!data) return undefined;
  if (typeof data === "string") {
    try {
      return readServerMessage(JSON.parse(data));
    } catch {
      return undefined;
    }
  }
  if (typeof data === "object") {
    const d = data as Record<string, unknown>;
    for (const key of ["message", "error"]) {
      const value = d[key];
      if (typeof value === "string" && value.trim()) return value.trim();
    }
  }
  return undefined;
};

export const getErrorMessage = (
  err: any,
  fallback = "Something went wrong. Please try again.",
): string => {
  if (!err) return fallback;

  const status: number | undefined = err.response?.status ?? err.status;

  // 5xx: never show server wording.
  if (status && status >= 500) return SERVER_TROUBLE;

  const server = readServerMessage(err.response?.data ?? err.body);
  if (server && !looksTechnical(server)) return server;

  if (err.code === "ECONNABORTED" || /timeout/i.test(err.message || "")) {
    return TIMEOUT_MESSAGE;
  }
  if (err.isAxiosError && !err.response) return OFFLINE_MESSAGE;
  if (/network request failed|network error|failed to fetch/i.test(err.message || "")) {
    return OFFLINE_MESSAGE;
  }

  const byStatus = messageForStatus(status);
  if (byStatus) return byStatus;

  const own = typeof err === "string" ? err : err.message;
  if (typeof own === "string" && own.trim() && !looksTechnical(own)) {
    return own.trim();
  }

  return fallback;
};

// For fetch(): builds an Error whose message is already user-friendly and
// that still carries the status for code that needs it.
export const errorFromResponse = async (
  response: Response,
  fallback: string,
): Promise<Error & { status: number }> => {
  let body: unknown;
  try {
    body = await response.text();
  } catch {
    body = undefined;
  }
  const err = new Error() as Error & { status: number; body?: unknown };
  err.status = response.status;
  err.body = body;
  err.message = getErrorMessage(err, fallback);
  return err;
};
