import { describe, expect, it } from "vitest";
import { buildSlides, splitLesson } from "./slides";

describe("lesson slides", () => {
  it("splits by headings and drops empty sections", () => {
    expect(
      splitLesson(
        "# Mảng\n\n## Tổng quan\n\nA\n\n### Video\n\nB\n\n## Trống\n",
      ),
    ).toEqual([
      { title: "Tổng quan", text: "A" },
      { title: "Video", text: "B" },
    ]);
  });

  it("keeps code comments that look like headings inside the code", () => {
    const code = "```python\n# không phải tiêu đề\nprint(1)\n```";
    expect(splitLesson(`Mở đầu\n\n## Ví dụ\n${code}`)).toEqual([
      { title: "", text: "Mở đầu" },
      { title: "Ví dụ", text: code },
    ]);
  });

  it("goes from the cover to content, files, then exercises without answers", () => {
    const slides = buildSlides({
      title: "Mảng",
      description: "Giới thiệu",
      content: "## Khái niệm\nX",
      attachments: [
        { id: "f", fileName: "a.pdf", contentType: "application/pdf" },
      ],
      exercises: [
        {
          title: "Quiz",
          prompt: "Chọn",
          quizQuestions: [
            { prompt: "2+2", options: ["3", "4"], answer: 1 } as never,
          ],
        },
      ],
    });
    expect(slides.map((slide) => slide.kind)).toEqual([
      "cover",
      "text",
      "file",
      "exercise",
    ]);
    expect(JSON.stringify(slides)).not.toContain("answer");
  });
});
