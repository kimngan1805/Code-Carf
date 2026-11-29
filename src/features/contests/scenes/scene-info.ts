import type { StageOptions } from "./stage3d";

export type Clue = { id: string; label: string; text: string; color?: string };

export type Control = {
  label: string;
  min: number;
  max: number;
  start: number;
  /** Chữ hiện cạnh thanh kéo, mặc định là chính con số. */
  show?: (value: number) => string;
};

/** Phần chữ của một cảnh: đủ dữ kiện để làm bài kể cả khi không có WebGL. */
export type SceneInfo = {
  clues: Clue[];
  controls: Control[];
  hint: string;
  /** Câu tường thuật theo các thanh kéo (không báo đúng sai). */
  readout?: (values: number[]) => string;
};

export type SceneWorld = {
  set: (values: number[]) => void;
  select: (id: string | null) => void;
  resetView: () => void;
  dispose: () => void;
};

export type CreateWorld = (
  host: HTMLElement,
  options: StageOptions,
) => SceneWorld;
