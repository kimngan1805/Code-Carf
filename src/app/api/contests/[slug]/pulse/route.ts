import { getContestPulse } from "@/features/contests/pulse";
import { fail, ok } from "@/lib/api-response";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const response = ok(await getContestPulse((await params).slug));
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (error) {
    return fail(error);
  }
}
