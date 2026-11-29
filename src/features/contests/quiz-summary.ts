/** "6 câu chọn đáp án · 4 câu điền key" cho bài trộn hai kiểu. */
export function quizSummary(questions: { mask: string }[]) {
  const keys = questions.filter((question) => question.mask).length;
  const picks = questions.length - keys;
  return [picks && `${picks} câu chọn đáp án`, keys && `${keys} câu điền key`]
    .filter(Boolean)
    .join(" · ");
}
