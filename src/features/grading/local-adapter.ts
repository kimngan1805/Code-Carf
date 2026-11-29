import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, realpath, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { GradeResult, GradingAdapter } from "./adapter";

/**
 * Chấm C++ ngay trên máy phát triển (macOS) để chạy thử và quay demo khi chưa có Judge0: biên
 * dịch bằng clang, chạy trong `sandbox-exec` không có mạng, không đọc được thư mục cá nhân, chỉ
 * ghi được vào thư mục tạm. Không dùng ở môi trường production.
 */
const CPP_LANGUAGE_ID = 54;
const MAX_OUTPUT = 4 * 1024 * 1024;

type Run = {
  code: number | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
  tooLong: boolean;
  ms: number;
};

function run(
  command: string,
  args: string[],
  options: { cwd: string; input?: string; timeoutMs: number },
): Promise<Run> {
  return new Promise((resolve, reject) => {
    const started = performance.now();
    const child = spawn(command, args, {
      cwd: options.cwd,
      // Không chuyển biến môi trường của máy chủ (khóa, mật khẩu) cho code thí sinh.
      env: {
        PATH: "/usr/bin:/bin",
        LANG: "en_US.UTF-8",
        TMPDIR: options.cwd,
        NODE_ENV: process.env.NODE_ENV,
      },
      detached: true,
    });
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    let tooLong = false;
    const kill = () => {
      try {
        process.kill(-child.pid!, "SIGKILL");
      } catch {
        child.kill("SIGKILL");
      }
    };
    const timer = setTimeout(() => {
      timedOut = true;
      kill();
    }, options.timeoutMs);
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
      if (stdout.length > MAX_OUTPUT) {
        tooLong = true;
        kill();
      }
    });
    child.stderr.on("data", (chunk) => {
      if (stderr.length < 8000) stderr += chunk;
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      const ms = Math.round(performance.now() - started);
      resolve({ code, stdout, stderr, timedOut, tooLong, ms });
    });
    child.stdin.on("error", () => undefined);
    child.stdin.end(options.input ?? "");
  });
}

const profile = (dir: string, fork: boolean) =>
  [
    "(version 1)",
    "(allow default)",
    "(deny network*)",
    '(deny file-read* (subpath "/Users") (subpath "/Volumes"))',
    "(deny file-write*)",
    `(allow file-write* (subpath ${JSON.stringify(dir)}) (literal "/dev/null"))`,
    fork ? "" : "(deny process-fork)",
  ].join("\n");

/** Hàm riêng của GCC mà thí sinh hay dùng nhưng libc++ không có cho số có dấu. */
const GCC_COMPAT = `
namespace std {
inline int __gcd(int a, int b) { return std::gcd(a, b); }
inline long __gcd(long a, long b) { return std::gcd(a, b); }
inline long long __gcd(long long a, long long b) { return std::gcd(a, b); }
}
`;

type Build = { dir: string; error: string | null };
const builds = new Map<string, Promise<Build>>();

async function compile(source: string): Promise<Build> {
  const dir = await realpath(
    await mkdtemp(path.join(tmpdir(), "codecarf-judge-")),
  );
  await mkdir(path.join(dir, "bits"));
  // clang trên macOS không có <bits/stdc++.h> như GCC.
  const headers =
    "algorithm array bitset cassert cctype cfloat chrono climits cmath complex cstdint cstdio cstdlib cstring deque functional iomanip iostream iterator limits list map memory numeric optional queue random set sstream stack stdexcept string string_view tuple unordered_map unordered_set utility variant vector";
  await Promise.all([
    writeFile(
      path.join(dir, "bits", "stdc++.h"),
      headers
        .split(" ")
        .map((name) => `#include <${name}>`)
        .join("\n") + GCC_COMPAT,
    ),
    writeFile(path.join(dir, "main.cpp"), source),
  ]);
  const result = await run(
    "/usr/bin/sandbox-exec",
    [
      "-p",
      profile(dir, true),
      "/usr/bin/clang++",
      "-std=c++17",
      "-O2",
      "-w",
      "-I",
      dir,
      "-o",
      "main",
      "main.cpp",
    ],
    { cwd: dir, timeoutMs: 30_000 },
  );
  if (result.timedOut) return { dir, error: "Biên dịch quá thời gian." };
  return {
    dir,
    error: result.code === 0 ? null : compilerOutput(result.stderr, dir),
  };
}

/** Bỏ đường dẫn tạm và dòng nhiễu của bộ công cụ, chỉ giữ lỗi biên dịch của thí sinh. */
const compilerOutput = (stderr: string, dir: string) =>
  stderr
    .split("\n")
    .filter((line) => !line.includes("couldn't create cache file"))
    .join("\n")
    .replaceAll(dir, "")
    .slice(0, 2000);

const normalize = (text: string) =>
  text
    .replaceAll("\r\n", "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trimEnd();

export const localGradingAdapter: GradingAdapter = {
  async grade(request): Promise<GradeResult> {
    if (process.env.NODE_ENV === "production" || process.platform !== "darwin")
      return {
        status: "ERROR",
        feedback: "Bộ chấm trên máy chỉ dùng khi phát triển trên macOS.",
      };
    if (request.languageId !== CPP_LANGUAGE_ID)
      return { status: "ERROR", feedback: "Bộ chấm trên máy chỉ hỗ trợ C++." };
    const key = createHash("sha256").update(request.source).digest("hex");
    let build = builds.get(key);
    if (!build) {
      build = compile(request.source);
      builds.set(key, build);
      build.catch(() => builds.delete(key));
      if (builds.size > 50) builds.delete(builds.keys().next().value!);
    }
    const { dir, error } = await build;
    if (error) return { status: "COMPILE_ERROR", feedback: error };
    const result = await run(
      "/usr/bin/sandbox-exec",
      ["-p", profile(dir, false), path.join(dir, "main")],
      {
        cwd: dir,
        input: request.input,
        // Cộng thời gian khởi động tiến trình (lần chạy đầu macOS kiểm tra file thực thi).
        timeoutMs: request.timeLimitMs + 1500,
      },
    );
    if (result.timedOut)
      return {
        status: "TIME_LIMIT_EXCEEDED",
        feedback: `Quá ${request.timeLimitMs} ms.`,
        runtimeMs: request.timeLimitMs,
      };
    const runtimeMs = Math.min(result.ms, request.timeLimitMs);
    if (result.tooLong || result.code !== 0)
      return {
        status: "RUNTIME_ERROR",
        feedback: result.tooLong
          ? "In ra quá nhiều dữ liệu."
          : result.stderr.replaceAll(dir, "").slice(0, 2000) ||
            "Chương trình dừng bất thường.",
        runtimeMs,
      };
    const passed = normalize(result.stdout) === normalize(request.expected);
    return {
      status: passed ? "ACCEPTED" : "WRONG_ANSWER",
      feedback: passed ? "Kết quả đúng." : "Kết quả khác đáp án.",
      runtimeMs,
    };
  },
};
