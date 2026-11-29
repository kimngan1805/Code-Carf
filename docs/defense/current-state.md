# Trạng thái sản phẩm dùng cho bảo vệ — 30/11/2026

Đối chiếu `main` tại commit `4859b5c7a7b4a1d93bab2bfcaa53eb6d9ea1bdd6`, GitHub API và source code. “Đã triển khai” dưới đây nghĩa là code đã merge; không tự đồng nghĩa mọi cấu hình production, dữ liệu demo hoặc nghiệm thu stakeholder đều đã kiểm tra.

| Luồng                     | Trạng thái code hiện tại                                                         | Bằng chứng                                                            |
| ------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Path và Room              | Đã có khám phá công khai, đăng ký, tiến độ, quản lý nội dung, xóa mềm và preview | #97, #101, #114, #165, #167; code trong `src/features/paths`, `rooms` |
| Nội dung học              | Đã có video/Markdown, tài liệu PDF/PPTX/DOCX, quiz và seed C++/Python/CTDL       | PR #175, #178                                                         |
| Kho tài liệu giáo viên    | Đã có bài tập và tài liệu dùng lại giữa các bài học                              | PR #180                                                               |
| Mở khóa/hoàn thành        | Đã có xử lý bài chỉ có nội dung, trạng thái tự luận chờ chấm và thứ tự bài tập   | PR #182                                                               |
| Tự luận                   | Đã upload ảnh, giáo viên xem/chấm điểm/phản hồi, học viên xem kết quả            | PR #163, #184; `/gv/grading`                                          |
| Tìm kiếm/report/thông báo | Đã merge #69, #46, #47 và #48; chuông đã nhận loại `REPORT_RESOLVED`             | PR #152, #159, #164, #158                                             |
| Hồ sơ và huy hiệu         | Đã có XP/streak/profile, huy hiệu Path và Top tuần; job theo tuần đã merge       | PR #162 và các task #21/#22/#23 đã đóng                               |
| Cuộc thi thường           | Đã có đăng ký, lượt thi, đồng hồ giờ server, kết quả và xếp hạng                 | `src/features/contests`; PR #185                                      |
| Đảo Kho Báu               | Đã có thi theo chặng, thời hạn riêng và top N đi tiếp                            | PR #185, #187                                                         |
| Lớp học                   | Đã có lớp theo Path, phòng live; video qua LiveKit là cấu hình tùy chọn          | PR #190                                                               |
| Đua code 3D               | Đã có cá nhân/đội, lời mời, chấm/ranking trong lớp và cuộc thi đua độc lập       | PR #192, #194                                                         |

## Sửa các nhận định cũ

- Không còn ghi #47/#48/#23 là code “chưa xong/chờ merge”: các PR tương ứng đã merge và issue con đã đóng.
- Epic #24/#49 vẫn mở trên board nhưng task con đã đóng; cần nghiệm thu/đóng Epic, không quy thành thiếu module.
- #128 vẫn mở là việc hoàn thiện hồ sơ/rà soát, không đồng nghĩa các file slide/Word/Markdown chưa tồn tại; PR #161 đã merge, bản này là lần cập nhật mới.
- #174/#176/#179/#181/#183/#186/#189/#191/#193 đã đóng. Các thông tin “chỉ có giao diện mẫu”, “chưa có quiz/tài liệu/lớp học/đua thật” không còn phản ánh main hiện tại.
- Snapshot mới có **80/121 issue đóng, 41 mở**; tổng bao gồm Epic và hồ sơ. **19 PR merge** trong cửa sổ bảy ngày trước snapshot, mọi nhánh đích; danh sách và thời điểm nằm trong `evidence.json`.
- Số 704 test, 61/105 issue và cửa sổ 12–18/11 là snapshot cũ; chuyển sang `previousSnapshot`, không dùng như số hiện tại.
- Bỏ điểm 5.6 do người soạn ước lượng ở bản cũ khỏi bảng điểm hiện hành: chưa được nhóm xác nhận và không phải kết quả Hội đồng. Bản mới giữ Rubric chính thức và bằng chứng theo từng thành phần để nhóm chốt điểm.

## Cấu hình cần phân biệt với tính năng đã viết

- `GRADER_ADAPTER=mock` trên máy hiện tại: mô phỏng nộp/chấm code. Code đã có adapter Judge0 và adapter local; adapter local dùng cho phát triển trên macOS, không dùng trên Windows/production. Không tự đổi adapter khi cập nhật tài liệu.
- Quiz chấm đáp án ở server, không phụ thuộc adapter chấm code; có thể dùng để demo điểm/tiến độ thật trên Windows.
- Lớp học vẫn dùng được khi thiếu LiveKit; video cần `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`. Local hiện chưa cấu hình video.
- Các seed/lịch thi phải chuẩn bị trước demo. Có code đăng ký không có nghĩa mọi contest trong DB đang mở hoặc tài khoản nào cũng đủ điều kiện.
- URL triển khai: `https://code-carf.onrender.com`. Khả năng truy cập từ môi trường trợ lý và thông tin UAT lưu riêng; không biến một lỗi truy cập mạng thành kết luận tính năng chưa triển khai.

Chi tiết kiểm tra local, kết quả CI, số migration và môi trường tại lần cập nhật được lưu ở `evidence.json`. Phần ký/phê duyệt và nghiệm thu xem `validation-checklist.md`.

Lần chạy mới: **1.125 test đạt, 3 skip, 142 file đạt** trên PostgreSQL local đã cập nhật **36 migration**. Ba ca trong `hai-au.test.ts` được skip vì kho đề Đảo Kho Báu riêng không có trong bản checkout, theo `hasPrivateIsland`; đây không phải lỗi test bị bỏ qua thủ công để làm xanh kết quả. Khi demo nội dung đảo thật, cần bộ đề mà nhóm sử dụng; không tự bổ sung đáp án riêng tư vào slide/repo.
