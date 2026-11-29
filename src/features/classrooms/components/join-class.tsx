"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActionNotice } from "@/features/admin/components/notice";
import { joinClassAction } from "../actions";

export function JoinClass() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setError("");
        try {
          const result = await joinClassAction(code);
          if (result.id) router.push(`/hv/classes/${result.id}`);
          else {
            setError(result.error ?? "Chưa vào được lớp.");
            setPending(false);
          }
        } catch {
          setError("Mất kết nối. Vui lòng thử lại.");
          setPending(false);
        }
      }}
      className="w-full space-y-2 sm:w-80"
    >
      <label className="block text-sm font-semibold" htmlFor="class-code">
        Có mã lớp?
      </label>
      <div className="flex gap-2">
        <input
          id="class-code"
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          maxLength={10}
          autoComplete="off"
          placeholder="VD: K7M2QX"
          className="min-w-0 flex-1 rounded-full border-2 border-input bg-background px-4 font-mono font-bold tracking-widest placeholder:font-sans placeholder:font-normal placeholder:tracking-normal focus-visible:border-primary focus-visible:outline-none"
        />
        <Button
          type="submit"
          disabled={pending || code.trim().length < 4}
          className="rounded-full"
        >
          {pending ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden />
          ) : (
            <ArrowRight className="size-4" aria-hidden />
          )}
          Vào lớp
        </Button>
      </div>
      <ActionNotice error={error} message="" />
    </form>
  );
}
