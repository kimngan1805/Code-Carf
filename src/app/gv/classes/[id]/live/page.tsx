import { notFound } from "next/navigation";
import { MeetRoom } from "@/features/classrooms/components/meet-room";
import { listPresentable } from "@/features/classrooms/present/service";
import { RACE_SETS } from "@/features/classrooms/race/sets";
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
  const lessons = await listPresentable(classroom.pathId);
  return (
    <div className="mx-auto w-full max-w-7xl">
      <MeetRoom
        classroomId={classroom.id}
        className={classroom.name}
        teacher
        lessons={lessons}
        raceSets={RACE_SETS.map(({ id, title, questions }) => ({
          id,
          title,
          count: questions.length,
        }))}
      />
    </div>
  );
}
