import { expect, it } from "vitest";
import { fenceCode, promptMarkdown, splitCodeBlocks } from "./code-blocks";

it("separates prose from code and merges neighbouring code blocks", () => {
  const text =
    "Sửa lỗi hàm sau.\n\nvoid f() {\n}\n\nint main() {\n}\n\nĐầu ra: n!.";
  expect(splitCodeBlocks(text).map((block) => block.code)).toEqual([
    false,
    true,
    false,
  ]);
  expect(fenceCode(text)).toContain(
    "```cpp\nvoid f() {\n}\n\nint main() {\n}\n```",
  );
});

it("treats a sentence mentioning a blank as prose", () => {
  expect(
    splitCodeBlocks(
      "Mỗi câu có một đoạn code với chỗ trống ___; chọn phần điền vào.",
    )[0].code,
  ).toBe(false);
});

it("keeps line breaks of prose and leaves fenced prompts alone", () => {
  expect(promptMarkdown("Đầu vào: n\nĐầu ra: m")).toBe(
    "Đầu vào: n  \nĐầu ra: m  ",
  );
  expect(fenceCode("a\n```\nx;\n```")).toBe("a\n```\nx;\n```");
});
