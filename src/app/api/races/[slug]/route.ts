import {
  actContestRace,
  getContestRace,
} from "@/features/race-contest/service";
import { assertSameOrigin } from "@/features/contests/http";
import { fail, ok } from "@/lib/api-response";
import { AppError } from "@/lib/errors";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ slug: string }> };

const fresh = (data: unknown) => {
  const response = ok(data);
  response.headers.set("Cache-Control", "no-store");
  return response;
};

export async function GET(_request: Request, { params }: Context) {
  try {
    return fresh(await getContestRace((await params).slug));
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
    return fresh(await actContestRace((await params).slug, body));
  } catch (error) {
    return fail(error);
  }
}
