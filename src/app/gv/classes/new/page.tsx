import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CreateClassForm } from "@/features/classrooms/components/create-class-form";
import { listClassPaths } from "@/features/classrooms/service";

export const metadata = { title: "Mở lớp · Code Carf" };

export default async function NewClassPage() {
  const paths = await listClassPaths();
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <header className="space-y-2">
        <Link
          href="/gv/classes"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Lớp học
        </Link>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Mở lớp mới
        </h1>
      </header>
      <CreateClassForm paths={paths} />
    </div>
  );
}
