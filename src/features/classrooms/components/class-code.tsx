"use client";

import { useState } from "react";
import { Check, Copy, Lock } from "lucide-react";

export function ClassCode({ code, open }: { code: string; open: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-2xl border-2 border-dashed border-primary/30 bg-background p-4">
      <p className="text-xs font-semibold text-muted-foreground">Mã lớp</p>
      <div className="mt-1 flex items-center justify-between gap-3">
        <span className="font-mono text-3xl font-bold tracking-[0.2em] text-primary">
          {code}
        </span>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            } catch {
              setCopied(false);
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-secondary/30 focus-visible:outline-2 focus-visible:outline-ring"
        >
          {copied ? (
            <Check className="size-3.5" aria-hidden />
          ) : (
            <Copy className="size-3.5" aria-hidden />
          )}
          {copied ? "Đã chép" : "Chép mã"}
        </button>
      </div>
      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
        {open ? (
          "Học viên nhập mã ở mục Lớp học để vào."
        ) : (
          <>
            <Lock className="size-3.5" aria-hidden />
            Mã đang khóa, không ai vào thêm được bằng mã.
          </>
        )}
      </p>
    </div>
  );
}
