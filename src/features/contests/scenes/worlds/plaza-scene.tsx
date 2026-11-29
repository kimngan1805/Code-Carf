"use client";

import { WorldScene } from "../world-scene";
import { info } from "./plaza-info";

const load = () => import("./plaza");

export default function Scene() {
  return <WorldScene info={info} load={load} />;
}
