import { notFound, redirect } from "next/navigation";
import { findRaceContest, raceHref } from "@/features/race-contest/catalog";
import { RaceRoom } from "@/features/race-contest/components/race-room";
import {
  getContestRace,
  getRaceContest,
} from "@/features/race-contest/service";

export const metadata = { title: "Phòng đua · Code Carf" };

export default async function RacePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const contest = findRaceContest(slug);
  if (!contest) notFound();
  const view = await getRaceContest(slug);
  // Chưa đăng ký hoặc chưa xuất phát lần nào thì về trang cuộc thi.
  if (!view.entry || !(await getContestRace(slug))) redirect(raceHref(slug));
  return <RaceRoom slug={slug} title={contest.title} />;
}
