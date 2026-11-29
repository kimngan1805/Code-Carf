export type Slide =
  | { kind: "cover"; title: string; text: string }
  | { kind: "text"; title: string; text: string }
  | {
      kind: "exercise";
      title: string;
      text: string;
      /** Câu trắc nghiệm, không kèm đáp án. */
      questions: { prompt: string; options: string[] }[];
    }
  | { kind: "file"; title: string; fileId: string; pdf: boolean };

/** Tách bài Markdown theo mục (`#`, `##`, `###`); dấu # trong khối code không phải tiêu đề. */
export function splitLesson(
  content: string,
): { title: string; text: string }[] {
  const parts: { title: string; lines: string[] }[] = [];
  let fence = "";
  for (const line of content.replace(/\r\n/g, "\n").split("\n")) {
    const mark = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (mark) {
      if (!fence) fence = mark;
      else if (mark[0] === fence[0] && mark.length >= fence.length) fence = "";
    }
    const heading =
      fence || mark ? null : /^#{1,3}\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading) parts.push({ title: heading[1], lines: [] });
    else {
      if (parts.length === 0) parts.push({ title: "", lines: [] });
      parts[parts.length - 1].lines.push(line);
    }
  }
  return parts
    .map((part) => ({ title: part.title, text: part.lines.join("\n").trim() }))
    .filter((part) => part.text);
}

/** Cả bài học thành các slide: bìa, từng mục, tài liệu đính kèm, bài tập. */
export function buildSlides(lesson: {
  title: string;
  description: string;
  content: string;
  attachments: { id: string; fileName: string; contentType: string }[];
  exercises: {
    title: string;
    prompt: string;
    quizQuestions: { prompt: string; options: string[] }[];
  }[];
}): Slide[] {
  return [
    { kind: "cover", title: lesson.title, text: lesson.description },
    ...splitLesson(lesson.content).map((part) => ({
      kind: "text" as const,
      title: part.title || lesson.title,
      text: part.text,
    })),
    ...lesson.attachments.map((file) => ({
      kind: "file" as const,
      title: file.fileName,
      fileId: file.id,
      pdf: file.contentType === "application/pdf",
    })),
    ...lesson.exercises.map((exercise) => ({
      kind: "exercise" as const,
      title: exercise.title,
      text: exercise.prompt,
      questions: exercise.quizQuestions.map(({ prompt, options }) => ({
        prompt,
        options,
      })),
    })),
  ];
}
