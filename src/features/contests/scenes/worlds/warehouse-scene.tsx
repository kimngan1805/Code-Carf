"use client";

import { WorldScene } from "../world-scene";
import { info } from "./warehouse-info";

const load = () => import("./warehouse");

export default function Scene() {
  return <WorldScene info={info} load={load} />;
}
