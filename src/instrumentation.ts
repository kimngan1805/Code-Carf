/** Chạy một lần khi máy chủ khởi động: định kỳ chốt các chặng thi đã hết giờ. */
export async function register() {
  // Điều kiện bao ngoài lệnh import để bản đóng gói edge bỏ hẳn phần dùng Node.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startContestScheduler } =
      await import("./features/contests/scheduler");
    startContestScheduler();
  }
}
