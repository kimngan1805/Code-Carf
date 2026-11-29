import type { RaceState } from "../race/service";

/** Câu nhiều bạn sai nhất đứng đầu để giảng viên chữa trước. */
export function RaceReview({ race }: { race: RaceState }) {
  return (
    <div className="absolute inset-0 overflow-y-auto bg-background p-4 pb-16 sm:p-6 sm:pt-16">
      <h2 className="text-lg font-bold">Chữa bài</h2>
      <ol className="mt-4 grid gap-4 xl:grid-cols-2">
        {race.review?.map((item) => (
          <li key={item.index} className="space-y-2 rounded-2xl border p-4">
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <p className="font-bold text-primary">Câu {item.index + 1}</p>
              <p
                className={
                  item.teams
                    ? "font-semibold text-destructive"
                    : "text-muted-foreground"
                }
              >
                {item.teams
                  ? `${item.teams} tàu trả lời sai, ${item.misses} lượt`
                  : "Chưa ai trả lời sai"}
              </p>
            </div>
            <p className="font-semibold">{item.prompt}</p>
            {item.code && (
              <pre className="overflow-x-auto rounded-xl bg-foreground p-3 font-mono text-sm leading-6 text-primary-foreground">
                {item.code}
              </pre>
            )}
            <p className="text-sm">
              Đáp án:{" "}
              <code className="font-mono font-bold text-success">
                {item.answer}
              </code>
            </p>
            <p className="text-sm text-muted-foreground">{item.explanation}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
