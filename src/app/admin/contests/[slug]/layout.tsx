import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContestAdminTabs } from "@/features/admin/components/contest-tabs";
import { PublishControls } from "@/features/admin/components/publish-controls";
import {
  getContestAdmin,
  getContestChecklist,
} from "@/features/admin/contest-read";
import { ContestAutoRefresh } from "@/features/contests/components/contest-auto-refresh";
import { PathBreadcrumb } from "@/features/paths/components/path-badges";
import { AppError } from "@/lib/errors";

export default async function ContestAdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getContestAdmin(slug).catch((error: unknown) => {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  });
  const { contest } = data;
  const checklist =
    contest.status === "DRAFT" ? await getContestChecklist(contest.id) : [];
  return (
    <div className="mx-auto w-full max-w-6xl space-y-5">
      <ContestAutoRefresh slug={slug} />
      <PathBreadcrumb
        items={[
          { label: "Tổ chức cuộc thi", href: "/admin/contests" },
          { label: contest.title },
        ]}
      />
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight break-words text-primary sm:text-3xl">
              {contest.title}
            </h1>
            <span className="rounded-full bg-secondary/60 px-3 py-1 text-xs font-bold text-primary">
              {data.statusLabel}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {contest.status !== "DRAFT" && (
            <Button asChild variant="outline">
              <Link href={`/contests/${contest.slug}`}>
                <ExternalLink className="size-4" aria-hidden />
                Trang thí sinh
              </Link>
            </Button>
          )}
          <PublishControls
            contestId={contest.id}
            status={contest.status}
            started={data.started}
            ready={checklist.every((item) => item.ok)}
          />
        </div>
      </header>
      <ContestAdminTabs slug={slug} />
      {children}
    </div>
  );
}
