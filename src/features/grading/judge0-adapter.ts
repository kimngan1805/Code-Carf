import { getEnv } from "../../lib/env";
import type { GradeStatus, GradingAdapter } from "./adapter";

/** Judge0 1.13 status ids: https://ce.judge0.com/#statuses-and-languages */
const JUDGE0_STATUS: Record<number, GradeStatus> = {
  3: "ACCEPTED",
  4: "WRONG_ANSWER",
  5: "TIME_LIMIT_EXCEEDED",
  6: "COMPILE_ERROR",
  7: "RUNTIME_ERROR", // SIGSEGV
  8: "RUNTIME_ERROR", // SIGXFSZ
  9: "RUNTIME_ERROR", // SIGFPE
  10: "RUNTIME_ERROR", // SIGABRT
  11: "RUNTIME_ERROR", // NZEC
  12: "RUNTIME_ERROR", // Other
  14: "RUNTIME_ERROR", // Exec format error
};

const MAX_FEEDBACK_LENGTH = 2000;

interface Judge0Response {
  token?: string;
  status?: { id?: number; description?: string };
  stderr?: string | null;
  compile_output?: string | null;
  message?: string | null;
  /** CPU time in seconds, as a string such as "0.012". */
  time?: string | null;
  /** Peak memory in KB. */
  memory?: number | null;
}

function truncate(text: string) {
  return text.length > MAX_FEEDBACK_LENGTH
    ? `${text.slice(0, MAX_FEEDBACK_LENGTH)}…`
    : text;
}

const encode = (text: string) => Buffer.from(text, "utf8").toString("base64");
const decode = (text: string | null | undefined) =>
  text ? Buffer.from(text, "base64").toString("utf8") : (text ?? null);

const TIMEOUT_MS = 20_000;
const ATTEMPTS = 4;
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

/**
 * Gọi Judge0, thử lại khi mạng lỗi, quá tải (429) hay máy chủ lỗi (5xx): trong cuộc thi mỗi bài
 * chỉ nộp một lần nên một nhịp mạng hỏng không được làm mất điểm.
 */
async function call(path: string, init?: RequestInit) {
  let failure = "Không kết nối được máy chấm";
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    if (attempt > 1) await pause(500 * 2 ** (attempt - 2));
    try {
      const response = await fetch(`${getEnv().JUDGE0_URL}${path}`, {
        ...init,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.ok) return (await response.json()) as Judge0Response;
      failure = `Judge0 HTTP ${response.status}`;
      if (response.status < 500 && response.status !== 429) break;
    } catch {
      failure = "Không kết nối được máy chấm";
    }
  }
  return failure;
}

/** Judge0 có thể trả về khi bài còn chờ (1) hay đang chạy (2): hỏi lại theo token tới khi xong. */
async function settle(first: Judge0Response) {
  let result = first;
  for (let turn = 0; turn < 30 && result.token; turn++) {
    if ((result.status?.id ?? 1) > 2) break;
    await pause(700);
    const next = await call(
      `/submissions/${encodeURIComponent(result.token)}?base64_encoded=true`,
    );
    if (typeof next === "string") return next;
    result = { token: result.token, ...next };
  }
  return result;
}

export const judge0GradingAdapter: GradingAdapter = {
  async grade(request) {
    // base64 để chữ có dấu trong code, dữ liệu và thông báo biên dịch không bị từ chối.
    const sent = await call("/submissions?wait=true&base64_encoded=true", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source_code: encode(request.source),
        language_id: request.languageId,
        stdin: encode(request.input),
        expected_output: encode(request.expected),
        cpu_time_limit: request.timeLimitMs / 1000,
        memory_limit: request.memoryLimitKb,
      }),
    });
    const raw = typeof sent === "string" ? sent : await settle(sent);
    if (typeof raw === "string") return { status: "ERROR", feedback: raw };
    const result: Judge0Response = {
      ...raw,
      stderr: decode(raw.stderr),
      compile_output: decode(raw.compile_output),
      message: decode(raw.message),
    };
    const status = JUDGE0_STATUS[result.status?.id ?? -1] ?? "ERROR";
    const description = result.status?.description ?? "Unknown Judge0 status";
    const details =
      status === "COMPILE_ERROR"
        ? result.compile_output
        : status === "RUNTIME_ERROR"
          ? (result.stderr ?? result.message)
          : status === "ERROR"
            ? result.message
            : null;
    const time = result.time ? Number.parseFloat(result.time) : Number.NaN;

    return {
      status,
      feedback: truncate(details ? `${description}: ${details}` : description),
      ...(Number.isFinite(time) ? { runtimeMs: Math.round(time * 1000) } : {}),
      ...(typeof result.memory === "number" ? { memoryKb: result.memory } : {}),
    };
  },
};
