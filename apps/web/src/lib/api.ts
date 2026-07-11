import type {
  ProblemDetail,
  ProblemSummary,
  Report,
  Session,
  StepResponse,
  SubmitStepRequest,
} from "@hldgym/schemas";

const API_BASE =
  typeof window !== "undefined"
    ? "/api/v1"
    : (process.env.API_BASE_URL ??
        process.env.NEXT_PUBLIC_API_BASE_URL ??
        "http://localhost:8000") + "/api/v1";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function getAiHeaders(): HeadersInit {
  if (typeof window === "undefined") return {};
  const provider = localStorage.getItem("hldgym:aiProvider") ?? "openai";
  const key = localStorage.getItem("hldgym:apiKey") ?? "";
  return {
    "X-AI-Provider": provider,
    "X-AI-Key": key,
  };
}

function extractDetail(detail: unknown): string {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    // FastAPI 422 validation errors: [{loc, msg, type}]
    return detail.map((e) => (typeof e === "object" && e !== null && "msg" in e ? String((e as Record<string, unknown>).msg) : String(e))).join("; ");
  }
  if (detail != null) return JSON.stringify(detail);
  return "Request failed";
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { headers: extraHeaders, ...rest } = init;
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: { "Content-Type": "application/json", ...(extraHeaders as Record<string, string>) },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ detail: res.statusText }));
    throw new ApiError(res.status, extractDetail(body.detail));
  }
  return res.json() as Promise<T>;
}

export const api = {
  listProblems(): Promise<ProblemSummary[]> {
    return request<ProblemSummary[]>("/problems");
  },

  getProblem(id: string): Promise<ProblemDetail> {
    return request<ProblemDetail>(`/problems/${id}`);
  },

  createSession(problemId: string): Promise<Session> {
    return request<Session>("/sessions", {
      method: "POST",
      body: JSON.stringify({ problem_id: problemId }),
    });
  },

  getSession(sessionId: string): Promise<Session> {
    return request<Session>(`/sessions/${sessionId}`);
  },

  getSteps(sessionId: string): Promise<StepResponse[]> {
    return request<StepResponse[]>(`/sessions/${sessionId}/steps`);
  },

  submitStep(sessionId: string, body: SubmitStepRequest): Promise<StepResponse> {
    return request<StepResponse>(`/sessions/${sessionId}/steps`, {
      method: "POST",
      headers: getAiHeaders(),
      body: JSON.stringify(body),
    });
  },

  getReport(sessionId: string): Promise<Report> {
    return request<Report>(`/sessions/${sessionId}/report`);
  },
};
