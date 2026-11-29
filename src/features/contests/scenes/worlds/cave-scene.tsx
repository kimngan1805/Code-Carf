"use client";

import { WorldScene } from "../world-scene";
import { info } from "./cave-info";

const load = () => import("./cave");

export default function Scene() {
  return <WorldScene info={info} load={load} />;
}
