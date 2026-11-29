const CODE_LINE =
  /([;{}]\s*(\/\/.*)?$)|^\s*(for|while|if|else|int|double|char|bool|auto|class|struct|virtual|public:|private:|void|std::|#include|\/\/)|___/;

const isCode = (block: string) => {
  const lines = block.split("\n").filter((line) => line.trim());
  // Câu văn dài có nhắc tới ký hiệu code vẫn là văn.
  if (
    lines.some((line) =>
      /\p{L}{2,}( \p{L}+){7,}/u.test(line.replace(/\/\/.*/, "")),
    )
  )
    return false;
  return (
    lines.length > 0 &&
    lines.filter((line) => CODE_LINE.test(line)).length / lines.length >= 0.5 &&
    /[;{}()=<]/.test(block)
  );
};

export type TextBlock = { code: boolean; text: string };

/** Tách đề viết tự do thành đoạn văn và đoạn code (các đoạn code liền nhau được gộp). */
export function splitCodeBlocks(text: string): TextBlock[] {
  const blocks: TextBlock[] = [];
  for (const part of text.split(/\n{2,}/)) {
    if (!part.trim()) continue;
    const code = isCode(part);
    const last = blocks.at(-1);
    if (last && last.code && code) last.text += `\n\n${part}`;
    else blocks.push({ code, text: part });
  }
  return blocks;
}

/** Bọc đoạn code trong khối ```cpp để đề hiện đúng khi dùng Markdown; đề đã có khối thì giữ nguyên. */
export function fenceCode(text: string) {
  if (text.includes("```")) return text;
  return splitCodeBlocks(text)
    .map((block) =>
      block.code ? "```cpp\n" + block.text + "\n```" : block.text,
    )
    .join("\n\n");
}

/** Đề để hiện bằng Markdown: giữ chỗ xuống dòng của phần văn, code nằm trong khối riêng. */
export function promptMarkdown(text: string, quiz = false) {
  let fenced = false;
  return (quiz ? text : fenceCode(text))
    .split("\n")
    .map((line) => {
      if (line.startsWith("```")) {
        fenced = !fenced;
        return line;
      }
      return fenced || !line.trim() || line.startsWith("|")
        ? line
        : `${line}  `;
    })
    .join("\n");
}
