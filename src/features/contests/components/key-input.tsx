"use client";

import { maskLength } from "@/features/quiz/keys";
import { cn } from "@/lib/utils";

/**
 * Ô điền key kiểu từng ký tự: mỗi gạch là một ký tự phải điền, khoảng trắng của key hiện thành
 * khe hở và không cần gõ. Một ô nhập thật phủ lên trên nên gõ, xóa, dán và trình đọc màn hình
 * đều dùng như bình thường.
 */
export function KeyInput({
  mask,
  value,
  onChange,
  label,
}: {
  mask: string;
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const total = maskLength(mask);
  const chars = [...value];
  const fit = (text: string) =>
    [...text.normalize("NFC").replace(/\s+/g, "")].slice(0, total).join("");
  const words = mask.split(" ");
  return (
    <div className="space-y-2">
      <div className="relative rounded-xl border-2 p-3 focus-within:border-primary focus-within:bg-secondary/20">
        <div
          aria-hidden
          className="flex min-h-9 flex-wrap gap-x-5 gap-y-2 font-mono text-lg font-bold"
        >
          {words.map((word, at) => {
            const start = words
              .slice(0, at)
              .reduce((sum, item) => sum + item.length, 0);
            return (
              <span key={at} className="flex flex-wrap gap-1">
                {[...word].map((_, index) => {
                  const char = chars[start + index];
                  return (
                    <span
                      key={index}
                      className={cn(
                        "grid h-9 w-5 place-items-center border-b-2",
                        char
                          ? "border-primary text-primary"
                          : "border-border text-muted-foreground",
                        start + index === chars.length &&
                          "border-accent-strong",
                      )}
                    >
                      {char ?? "-"}
                    </span>
                  );
                })}
              </span>
            );
          })}
        </div>
        <input
          aria-label={`${label}: điền ${total} ký tự`}
          value={value}
          onChange={(event) => {
            const text = event.target.value;
            // Bộ gõ tiếng Việt đang ghép dấu thì chưa cắt, ghép xong mới cắt theo số ô.
            onChange(
              (event.nativeEvent as InputEvent).isComposing ? text : fit(text),
            );
          }}
          onCompositionEnd={(event) => onChange(fit(event.currentTarget.value))}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className="absolute inset-0 size-full cursor-text rounded-xl bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent"
        />
      </div>
      <p className="text-xs font-normal text-muted-foreground tabular-nums">
        {Math.min(chars.length, total)}/{total} ký tự
        {mask.includes(" ") && " · khoảng trắng tự có, không cần gõ"}
      </p>
    </div>
  );
}
