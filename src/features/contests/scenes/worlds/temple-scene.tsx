"use client";

import { WorldScene } from "../world-scene";
import { info } from "./temple-info";

const load = () => import("./temple");

export default function Scene() {
  return <WorldScene info={info} load={load} />;
}
