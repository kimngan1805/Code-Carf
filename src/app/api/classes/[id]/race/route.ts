import { actRace, getRace } from "@/features/classrooms/race/service";
import { assertSameOrigin } from "@/features/contests/http";
import { fail, ok } from "@/lib/api-response";
import { AppError } from "@/lib/errors";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

const fresh = (data: unknown) => {
  const response = ok(data);
  response.headers.set("Cache-Control", "no-store");
  return response;
};

export async function GET(_request: Request, { params }: Context) {
  try {
    return fresh(await getRace((await params).id));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request, { params }: Context) {
  try {
    assertSameOrigin(request);
    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object")
      throw new AppError(400, "INVALID_RACE", "Câu trả lời không hợp lệ.");
    return fresh(await actRace((await params).id, body));
  } catch (error) {
    return fail(error);
  }
}
