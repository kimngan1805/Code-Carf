import { notFound } from "next/navigation";
import {
  CloudLightning,
  Flag,
  Sailboat,
  Timer,
  Users,
  Wind,
} from "lucide-react";
import { PathBreadcrumb } from "@/features/paths/components/path-badges";
import {
  findRaceContest,
  formatRaceTime,
} from "@/features/race-contest/catalog";
import { RaceBoard } from "@/features/race-contest/components/race-board";
import { RaceEntryPanel } from "@/features/race-contest/components/race-entry-panel";
import { RacePreview } from "@/features/race-contest/components/race-preview";
import { getRaceContest } from "@/features/race-contest/service";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const contest = findRaceContest((await params).slug);
  return { title: `${contest?.title ?? "Đua code"} · Code Carf` };
}

const RULES = [
  [Wind, "Đúng từ 3 câu liên tiếp thì căng buồm, tàu đi xa hơn mỗi câu."],
  [CloudLightning, "Trả lời sai thì gặp bão, chờ 4 giây rồi làm lại câu đó."],
  [Users, "Đua đội: cả đội chung một tàu, ai trả lời đúng trước thì tính."],
  [Sailboat, "Ba đội máy cùng đua nên vào một mình vẫn có đối thủ."],
  [
    Flag,
    "Về đích lần đầu được 30 XP. Đua lại để phá kỷ lục, không cộng thêm XP.",
  ],
] as const;

export default async function RaceContestPage({ params }: Props) {
  const { slug } = await params;
  if (!findRaceContest(slug)) notFound();
  const view = await getRaceContest(slug);
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PathBreadcrumb
        items={[
          { label: "Tất cả cuộc thi", href: "/contests" },
          { label: view.contest.title },
        ]}
      />
      <RacePreview />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <section className="space-y-4 rounded-3xl border-2 bg-background p-6">
            <ul className="flex flex-wrap gap-2 text-xs font-semibold text-primary">
              {view.contest.topics.map((topic) => (
                <li
                  key={topic}
                  className="rounded-full bg-secondary/60 px-3 py-1"
                >
                  {topic}
                </li>
              ))}
            </ul>
            <h1 className="text-3xl font-bold text-primary">
              {view.contest.title}
            </h1>
            <p className="text-muted-foreground">{view.contest.tagline}</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Timer className="size-4 text-primary" aria-hidden />
                Tối đa 5 phút
              </li>
              <li className="flex items-center gap-2">
                <Flag className="size-4 text-primary" aria-hidden />
                {view.questions} thử thách
              </li>
              <li className="flex items-center gap-2">
                <Users className="size-4 text-primary" aria-hidden />
                {view.entrants} người đã đăng ký
              </li>
            </ul>
            <ul className="space-y-2.5 border-t pt-4 text-sm">
              {RULES.map(([Icon, text]) => (
                <li key={text} className="flex items-start gap-3">
                  <Icon
                    className="mt-0.5 size-4 shrink-0 text-accent-strong"
                    aria-hidden
                  />
                  {text}
                </li>
              ))}
            </ul>
          </section>
          <RaceBoard view={view} />
        </div>
        <aside className="order-first space-y-4 rounded-3xl border-2 border-primary/30 bg-background p-6 lg:sticky lg:top-24 lg:order-none">
          <RaceEntryPanel view={view} />
          {view.best && (
            <p className="border-t pt-4 text-sm">
              Kỷ lục của bạn:{" "}
              <b className="tabular-nums">{formatRaceTime(view.best.ms)}</b>,
              hạng {view.best.rank}
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
