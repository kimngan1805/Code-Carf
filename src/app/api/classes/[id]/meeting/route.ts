import { getMeetingTicket } from "@/features/classrooms/meeting";
import { fail, ok } from "@/lib/api-response";
import { assertSameOrigin } from "@/features/contests/http";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    assertSameOrigin(request);
    const response = ok(await getMeetingTicket((await params).id));
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (error) {
    return fail(error);
  }
}
