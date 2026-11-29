"use client";

import dynamic from "next/dynamic";
import type { SceneName } from "./scene-tag";

const scenes = {
  "hai-au": dynamic(() => import("./hai-au-scene"), { ssr: false }),
  forest: dynamic(() => import("./worlds/forest-scene"), { ssr: false }),
  dam: dynamic(() => import("./worlds/dam-scene"), { ssr: false }),
  temple: dynamic(() => import("./worlds/temple-scene"), { ssr: false }),
  cave: dynamic(() => import("./worlds/cave-scene"), { ssr: false }),
  plaza: dynamic(() => import("./worlds/plaza-scene"), { ssr: false }),
  warehouse: dynamic(() => import("./worlds/warehouse-scene"), { ssr: false }),
  volcano: dynamic(() => import("./worlds/volcano-scene"), { ssr: false }),
} satisfies Record<SceneName, unknown>;

export function ContestScene({ name }: { name: SceneName }) {
  const Scene = scenes[name];
  return <Scene />;
}
