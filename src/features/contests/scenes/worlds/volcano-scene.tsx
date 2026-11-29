"use client";

import { WorldScene } from "../world-scene";
import { info } from "./volcano-info";

const load = () => import("./volcano");

export default function Scene() {
  return <WorldScene info={info} load={load} />;
}
