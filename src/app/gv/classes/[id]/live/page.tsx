import { notFound } from "next/navigation";
import { MeetRoom } from "@/features/classrooms/components/meet-room";
import { ownClass, requireTeacher } from "@/features/classrooms/service";
import { AppError } from "@/lib/errors";

export const metadata = { title: "Buổi học · Code Carf" };

export default async function TeacherLivePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireTeacher();
  const classroom = await ownClass(user, (await params).id).catch((error) => {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  });
  return (
    <div className="mx-auto w-full max-w-7xl">
      <MeetRoom classroomId={classroom.id} className={classroom.name} teacher />
    </div>
  );
}
