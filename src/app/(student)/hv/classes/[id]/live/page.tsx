import { notFound, redirect } from "next/navigation";
import { MeetRoom } from "@/features/classrooms/components/meet-room";
import { joinedClass, requireStudent } from "@/features/classrooms/service";
import { AppError } from "@/lib/errors";

export const metadata = { title: "Buổi học · Code Carf" };

export default async function StudentLivePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const classroom = await requireStudent()
    .then((user) => joinedClass(user.id, id))
    .catch((error) => {
      if (error instanceof AppError && error.status === 404) notFound();
      if (error instanceof AppError && error.status === 403)
        redirect("/forbidden");
      throw error;
    });
  return (
    <div className="mx-auto w-full max-w-7xl">
      <MeetRoom
        classroomId={classroom.id}
        className={classroom.name}
        teacher={false}
      />
    </div>
  );
}
