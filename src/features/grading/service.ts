import { getEnv } from "../../lib/env";
import { judge0GradingAdapter } from "./judge0-adapter";
import { localGradingAdapter } from "./local-adapter";
import { mockGradingAdapter } from "./mock-adapter";

export function getGradingAdapter() {
  const adapter = getEnv().GRADER_ADAPTER;
  if (adapter === "judge0") return judge0GradingAdapter;
  if (adapter === "local") return localGradingAdapter;
  return mockGradingAdapter;
}
