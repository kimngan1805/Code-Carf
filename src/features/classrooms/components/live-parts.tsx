import Link from "next/link";
import { CircleCheck, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LiveLoading() {
  return (
    <p
      role="status"
      className="flex items-center justify-center gap-2 p-16 text-muted-foreground"
    >
      <LoaderCircle className="size-5 animate-spin" aria-hidden />
      Đang vào buổi học...
    </p>
  );
}

export function LiveEnded({ back }: { back: string }) {
  return (
    <section className="mx-auto max-w-lg space-y-3 rounded-3xl border-2 border-primary/20 bg-background p-10 text-center">
      <CircleCheck className="mx-auto size-12 text-success" aria-hidden />
      <h1 className="text-xl font-bold">Buổi học đã kết thúc</h1>
      <p className="text-sm text-muted-foreground">
        Điểm danh và câu hỏi của buổi học đã được lưu.
      </p>
      <Button asChild className="rounded-full">
        <Link href={back}>Về lớp học</Link>
      </Button>
    </section>
  );
}

export function LiveLost() {
  return (
    <p
      role="status"
      className="rounded-2xl bg-warning/10 p-3 text-sm text-warning"
    >
      Chưa kết nối được với lớp, đang thử lại...
    </p>
  );
}
