export const SCENES = [
  "hai-au",
  "forest",
  "dam",
  "temple",
  "cave",
  "plaza",
  "warehouse",
  "volcano",
] as const;
export type SceneName = (typeof SCENES)[number];

const TAG = /<!--\s*canh-3d:\s*([a-z0-9-]+)\s*-->\s*/;

/**
 * Đề khai báo cảnh 3D bằng chú thích ẩn `<!-- canh-3d: ten-canh -->`. Nơi không có cảnh 3D
 * (trang soạn đề, trang chấm) Markdown tự bỏ chú thích nên đề vẫn đọc bình thường.
 */
export function splitScene(prompt: string): {
  scene: SceneName | null;
  text: string;
} {
  const name = TAG.exec(prompt)?.[1];
  return {
    scene: SCENES.find((item) => item === name) ?? null,
    text: prompt.replace(TAG, ""),
  };
}
