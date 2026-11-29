# Quay demo Đảo Kho Báu C++

Chuẩn bị: `GRADER_ADAPTER="local"` trong `.env` (chỉ macOS, chỉ để phát triển), chạy `npx prisma migrate deploy`, khởi động lại máy chủ dev.

1. `npm run demo:island reset`: đưa cuộc thi về bản nháp, đề gốc, chưa có thí sinh. **Xóa mọi lượt thi Đảo Kho Báu trên máy.**
2. Ban tổ chức đăng nhập ở `http://admin.localhost:3000`, thí sinh ở `http://localhost:3000`. Hai địa chỉ giữ hai phiên riêng nên quay song song được.
3. Ban tổ chức: Tổ chức cuộc thi → xem Đề thi, Lịch thi, Thông tin → **Xuất bản**.
4. Thí sinh: Cuộc thi → Đăng ký tham gia. Sau đó `npm run demo:island register` để có thêm 12 thí sinh.
5. Mỗi chặng: ban tổ chức **Mở chặng ngay** → thí sinh vào thi và nộp → `npm run demo:island play` → ban tổ chức **Đóng và chốt**.
6. Lấy top 8 sau chặng 3, top 4 sau chặng 6. Chặng 8 chốt xong hiện bục vinh danh.

Mở trước một lần từng trang (kể cả phòng thi) để máy chủ dev biên dịch xong, lúc quay sẽ không phải chờ.

Ẩn/hiện các cuộc thi khác: `src/features/contests/visibility.ts`.
