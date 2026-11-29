"use client";

import { WorldScene } from "../world-scene";
import { info } from "./dam-info";

const load = () => import("./dam");

export default function Scene() {
  return <WorldScene info={info} load={load} />;
}
