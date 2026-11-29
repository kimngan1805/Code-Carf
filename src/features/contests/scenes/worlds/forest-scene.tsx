"use client";

import { WorldScene } from "../world-scene";
import { info } from "./forest-info";

const load = () => import("./forest");

export default function Scene() {
  return <WorldScene info={info} load={load} />;
}
