"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Result = { error: string | null; message?: string };

/** Chạy một thao tác của ban tổ chức, giữ trạng thái chờ và lời nhắn kết quả. */
export function useContestAction() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  async function run(task: () => Promise<Result>, done = "Đã lưu.") {
    setPending(true);
    setError("");
    setMessage("");
    try {
      const result = await task();
      if (result.error) {
        setError(result.error);
        return false;
      }
      setMessage(result.message ?? done);
      router.refresh();
      return true;
    } catch {
      setError("Mất kết nối. Vui lòng thử lại.");
      return false;
    } finally {
      setPending(false);
    }
  }
  const clear = () => {
    setError("");
    setMessage("");
  };
  return { pending, error, message, run, clear };
}
