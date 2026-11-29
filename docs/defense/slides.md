# Code Carf — báo cáo bảo vệ theo code hiện tại

Bằng chứng ngày 2026-11-30; commit 4859b5c7a7b4a1d93bab2bfcaa53eb6d9ea1bdd6.

Nội dung sản phẩm được đối chiếu với main và PR đã merge. Các xác nhận hành chính/nghiệm thu được theo dõi riêng trong validation-checklist.md.

---

## 1. Code Carf · Học tập và thi lập trình (0:20)

- Nguyễn Ánh Kim Ngân — Project Lead · Trần Đình Quang — Technical Lead.
- Nguyễn Nhã Quỳnh Nhi — Backend · Hồ Ngọc Sơn — Frontend · Phan Thanh Phúc — QA/Test.
- Pathway 1 theo hồ sơ nhóm · GVHD: TS. Nguyễn Thanh Tuấn.

**Ghi chú người nói:** Giới thiệu tên sản phẩm và nhóm theo Charter/PDF đã cung cấp. Vai trò chuẩn không có nghĩa mỗi người chỉ làm một lớp kỹ thuật. Bản trình bày đã cập nhật theo main ngày 2026-11-30.

- Bằng chứng: supplied-evidence.md
- Bằng chứng: evidence.json

---

## 2. Một nền tảng cho trọn luồng học (0:35)

- Người học đã có lộ trình, bài học, tài liệu, bài tập và phản hồi trên cùng hệ thống.
- Giảng viên đã soạn nội dung, quản lý lớp, chấm tự luận và theo dõi hoạt động thi.
- Luồng giá trị đã hình thành: khám phá → học và luyện tập → thi đấu → tiến độ, thành tích.

**Ghi chú người nói:** Dùng Business Case trong Charter: giảm phân tán công cụ và công sức đối chiếu. Mô tả chức năng đã triển khai; không thêm số người dùng hay mức tiết kiệm thời gian không có dữ liệu.

- Bằng chứng: current-state.md
- Bằng chứng: supplied-evidence.md

---

## 3. Kiến trúc và phân rã công việc (0:45)

- Next.js 16 / React 19 / TypeScript → service → repository → Prisma/PostgreSQL.
- Render và Supabase cho triển khai/lưu trữ; Three.js cho cảnh đua 3D; LiveKit hỗ trợ video theo cấu hình.
- Hồ sơ WBS đã phân rã 11 nhánh / 36 gói; các phần mở rộng mới được truy vết bằng issue và PR.

**Ghi chú người nói:** Kiến trúc lấy từ code và package.json hiện tại. WBS 11/36 là baseline của hồ sơ đã cung cấp, không tuyên bố tài liệu đó đã tự bao phủ các mở rộng lớp học/đua code. Video chỉ hoạt động khi có cấu hình LiveKit.

- Bằng chứng: ../../package.json
- Bằng chứng: ../../prisma/schema.prisma
- Bằng chứng: current-state.md

---

## 4. Lộ trình học đã có nội dung và tương tác (0:45)

- Khám phá Path công khai, đăng ký học, đọc lý thuyết/video và mở tài liệu PDF/PPTX/DOCX.
- Trắc nghiệm được chấm tự động; bài code có editor; tự luận có upload ảnh và giáo viên chấm/phản hồi.
- Tiến độ, điều kiện mở Room kế tiếp, XP, streak, huy hiệu và lịch sử bài nộp đã được nối với luồng học.
- Đã có bộ seed C++, Python, cấu trúc dữ liệu và kho tài liệu dùng lại cho giáo viên.

**Ghi chú người nói:** Các phần này đã merge qua #175/#178/#180/#182/#184. Trắc nghiệm chấm đáp án thật ở server, độc lập adapter chấm code. Chấm tự luận hiện có giáo viên thực hiện; không nói Gemini đã chấm tự động.

- Bằng chứng: current-state.md
- Bằng chứng: https://github.com/kimngan1805/Code-Carf/pull/178
- Bằng chứng: https://github.com/kimngan1805/Code-Carf/pull/184

---

## 5. Thi tính giờ, lớp học và đua code (0:40)

- Cuộc thi thật đã có đăng ký, giờ server, lượt làm bài và bảng xếp hạng.
- Đảo Kho Báu C++ đã có chặng thi, thời hạn từng chặng và quy tắc chọn top N đi tiếp.
- Lớp học theo Path và đua code 3D đã có chế độ cá nhân/đội, lời mời và bảng thành tích.
- Lượt đua độc lập đã được nối với trang cuộc thi; không còn chỉ là khung minh họa giao diện.

**Ghi chú người nói:** Đối chiếu các PR #185/#187/#190/#192/#194 đã merge, không lấy nhánh đang mở làm tính năng hoàn thành. Việc vào thi vẫn phụ thuộc dữ liệu lịch, đăng ký và điều kiện truy cập; khả năng thực thi code phụ thuộc adapter.

- Bằng chứng: current-state.md
- Bằng chứng: https://github.com/kimngan1805/Code-Carf/pull/187
- Bằng chứng: https://github.com/kimngan1805/Code-Carf/pull/194

---

## 6. Hybrid và số liệu thực thi hiện tại (0:40)

- Nhóm đã kết hợp mốc quản trị của học phần với GitHub Issues, Projects và Pull Requests.
- Snapshot 2026-11-30: 80/121 issue đã đóng; có cả Epic và hồ sơ trong tổng số này.
- Trong 7 ngày trước snapshot, repository đã merge 19 PR, tính mọi nhánh đích.
- Baseline hồ sơ 260 SP là số liệu kế hoạch; không dùng số PR hoặc tỷ lệ đóng issue để thay Velocity.

**Ghi chú người nói:** Cửa sổ và danh sách PR được lưu trong evidence.json. Lịch sử 19/11 vẫn được giữ ở previousSnapshot, không trộn với số hiện tại. Epic mở có thể chỉ chờ nghiệm thu/đóng trạng thái dù task con đã merge.

- Bằng chứng: evidence.json
- Bằng chứng: current-state.md
- Bằng chứng: https://github.com/users/kimngan1805/projects/2

---

## 7. Tích hợp thay đổi và bài học quản trị (0:40)

- Nhóm đã ghép luồng học, report, thông báo và huy hiệu qua các PR; #158/#162/#164 đều đã merge.
- Xung đột kiểu Notification và phản hồi report đã được xử lý trong commit đối chiếu trên main.
- Các mở rộng mới đã có issue/PR riêng; phạm vi sản phẩm hiện tại rộng hơn baseline CR-03 cũ.
- Bài học: cập nhật đồng thời code, dữ liệu, hồ sơ và kịch bản demo khi phạm vi thay đổi.

**Ghi chú người nói:** Không tiếp tục nói report/thông báo còn chờ merge. Phần kỹ thuật tích hợp đã hoàn thành. Chữ ký và quyết định CR là chứng cứ quản trị riêng: theo dõi ở checklist nội bộ, không dùng chúng để gán nhầm chức năng là chưa làm.

- Bằng chứng: current-state.md
- Bằng chứng: evidence.json
- Bằng chứng: https://github.com/kimngan1805/Code-Carf/commit/51f5ae4

---

## 8. Chất lượng và kiểm soát truy cập (0:35)

- Bản main 4859b5c: 1125 test đạt / 142 file; 3 test skip được ghi rõ.
- Kết quả lint, typecheck, build và phạm vi chạy test được ghi rõ theo lần kiểm tra.
- Test đã bao phủ quyền sở hữu, khóa Room, report/thông báo, trắc nghiệm, lớp học và luật đua.
- Kết quả kỹ thuật được tách khỏi UAT của stakeholder và kết quả diễn tập.

**Ghi chú người nói:** Đọc trạng thái từng check trong evidence.json; không tuyên bố local PASS nếu lần chạy còn lỗi hoặc bị skip. Số test không phải coverage hay chứng minh không có lỗi. CI riêng của commit nằm trong bằng chứng GitHub.

- Bằng chứng: evidence.json
- Bằng chứng: current-state.md
- Bằng chứng: ../../.github/workflows/ci.yml

---

## 9. Rubric và bằng chứng bàn giao (0:35)

- Rubric học phần: kế hoạch 30% · phương pháp luận 20% · thực thi 30% · trình bày/demo 20%.
- Nhóm đã có bộ Charter, WBS, rủi ro, Retro, CR, báo cáo, kịch bản UAT và slide.
- Bảng tự đánh giá đã liên kết từng tiêu chí với code, hồ sơ và kết quả kiểm tra.
- Bản nộp cuối được đối chiếu riêng với xác nhận stakeholder và các mục ký/phê duyệt trong hồ sơ.

**Ghi chú người nói:** Các file nguồn trong bangchung không đổi hash so với lần đọc trước; kết quả/chữ ký trong mẫu không được tự điền. Điểm chính thức của nhóm cần nhóm chốt, không tự tăng/giảm bằng cách đếm tính năng. Dành chi tiết giấy tờ cho appendix thay vì lặp cảnh báo trên slide sản phẩm.

- Bằng chứng: rubric.md
- Bằng chứng: validation-checklist.md
- Bằng chứng: course-requirements.md

---

## 10. Demo trọn luồng, đúng 5 phút (0:25)

- Path → Room → trắc nghiệm/kết quả → tiến độ; sau đó vào cuộc thi và quan sát đồng hồ.
- Tùy dữ liệu đã chuẩn bị, mở nhanh lớp học hoặc đua 3D để giới thiệu phần mở rộng.
- URL: https://code-carf.onrender.com · dự phòng: bản local và PDF offline.
- Kết thúc slide ở phút 6, demo ở phút 11; dành phút 11–16 cho Hội đồng.

**Ghi chú người nói:** Xem demo.md cho tài khoản, dữ liệu và bước kiểm tra trước buổi bảo vệ. Trên máy Windows hiện tại dùng mock cho bài code; chọn quiz để chứng minh kết quả chấm thật mà không phụ thuộc Judge0. Không bật local adapter dành cho macOS trên Windows.

- Bằng chứng: demo.md
- Bằng chứng: current-state.md
