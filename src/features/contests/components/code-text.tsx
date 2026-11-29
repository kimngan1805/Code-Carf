import { splitCodeBlocks } from "../code-blocks";

/** Câu hỏi có thể kèm đoạn code: đoạn code hiện trong khung chữ đều nét. */
export function CodeText({ text }: { text: string }) {
  return (
    <span className="block min-w-0 flex-1 space-y-2">
      {splitCodeBlocks(text).map((block, index) =>
        block.code ? (
          <code
            key={index}
            className="block overflow-x-auto rounded-lg bg-foreground/5 px-3 py-2 font-mono text-[13px] leading-6 whitespace-pre"
          >
            {block.text}
          </code>
        ) : (
          <span key={index} className="block break-words whitespace-pre-wrap">
            {block.text}
          </span>
        ),
      )}
    </span>
  );
}
