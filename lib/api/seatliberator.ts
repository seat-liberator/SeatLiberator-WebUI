export type CredentialSignInRequest = {
  email: string;
  password: string;
};

export type CredentialSignUpRequest = {
  nickname: string;
  email: string;
  password: string;
};

export type IssuedTokenEntry = {
  accessToken: string;
  refreshToken: string;
};

export type ProblemDetail = {
  type: string;
  title: string;
  status: number;
  detail: string;
  code: string;
  instance?: string;
};

export class SeatLiberatorApiError extends Error {
  status: number;
  body: unknown;

  constructor(status: number, body: unknown) {
    super(resolveApiErrorMessage(status, body));
    this.name = "SeatLiberatorApiError";
    this.status = status;
    this.body = body;
  }
}

const apiBaseUrlEnv = "SEATLIBERATOR_API_BASE_URL";

export function getSeatLiberatorApiBaseUrl() {
  const baseUrl = process.env[apiBaseUrlEnv]?.trim();

  if (!baseUrl) {
    throw new Error(`Missing ${apiBaseUrlEnv}`);
  }

  return baseUrl.replace(/\/+$/, "");
}

export async function postSeatLiberatorJson<TRequest, TResponse>(
  path: string,
  payload: TRequest,
) {
  const url = getSeatLiberatorApiBaseUrl() + path;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const body = await readResponseBody(response);

  if (!response.ok) {
    throw new SeatLiberatorApiError(response.status, body);
  }

  return body as TResponse;
}

export function toClientApiError(error: unknown) {
  if (error instanceof SeatLiberatorApiError) {
    const problem = isProblemDetail(error.body) ? error.body : undefined;

    return {
      status: error.status,
      message: problem?.detail ?? error.message,
      code: problem?.code,
    };
  }

  if (error instanceof Error && error.message.includes(apiBaseUrlEnv)) {
    return {
      status: 500,
      message: "API base URL is not configured.",
      code: "API_BASE_URL_MISSING",
    };
  }

  return {
    status: 500,
    message: "Authentication request failed.",
    code: "AUTH_REQUEST_FAILED",
  };
}

async function readResponseBody(response: Response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

function resolveApiErrorMessage(status: number, body: unknown) {
  if (isProblemDetail(body)) {
    return body.detail;
  }

  if (typeof body === "string" && body.trim()) {
    return body;
  }

  return `SeatLiberator API request failed with status ${status}.`;
}

function isProblemDetail(body: unknown): body is ProblemDetail {
  if (!body || typeof body !== "object") {
    return false;
  }

  const candidate = body as Partial<ProblemDetail>;

  return (
    typeof candidate.type === "string" &&
    typeof candidate.title === "string" &&
    typeof candidate.status === "number" &&
    typeof candidate.detail === "string" &&
    typeof candidate.code === "string"
  );
}
