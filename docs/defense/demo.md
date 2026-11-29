# Kịch bản bảo vệ theo code hiện tại — 30/11/2026

Tổng thời lượng **16 phút = 6 phút slide + 5 phút Live Demo + 5 phút Q&A**. Nội dung lấy từ main trong `evidence.json`; phần ký/nghiệm thu theo checklist riêng. Không dùng các dòng “chưa có code” của snapshot 19/11 cho tính năng nay đã merge.

## Phút 0–6: thuyết trình

| Slide | Nội dung                              | Giây | Mốc kết thúc |
| ----- | ------------------------------------- | ---- | ------------ |
| 1     | Nhóm, dự án và vai trò                | 20   | 0:20         |
| 2     | Business Case và luồng giá trị        | 35   | 0:55         |
| 3     | Kiến trúc và WBS                      | 45   | 1:40         |
| 4     | Lộ trình, nội dung và bài tập         | 45   | 2:25         |
| 5     | Thi tính giờ, lớp học và đua code     | 40   | 3:05         |
| 6     | Hybrid và chỉ số thực thi             | 40   | 3:45         |
| 7     | Tích hợp thay đổi và bài học quản trị | 40   | 4:25         |
| 8     | Chất lượng và quyền truy cập          | 35   | 5:00         |
| 9     | Rubric và bàn giao                    | 35   | 5:35         |
| 10    | Chuyển sang demo                      | 25   | 6:00         |

## Chuẩn bị bản chạy và dữ liệu

1. Chốt bản main và kiểm tra URL `https://code-carf.onrender.com`; chuẩn bị sẵn localhost làm dự phòng. File `evidence.json` ghi commit được đối chiếu, không khẳng định production tự trùng commit này nếu chưa kiểm tra.
2. Local: Node 22, npm; bật Docker/PostgreSQL, `npm ci`, `npm run db:deploy`, `npx prisma generate`, rồi `npm run dev` hoặc build/start. Không thay `.env` bằng file mẫu và không đưa mật khẩu/token lên slide.
3. Chọn một Path đã publish, có Room lý thuyết/tài liệu và một quiz ngắn. Dùng học viên demo chưa hoàn thành Room đó; Room sau còn khóa để quan sát mở khóa. Kiểm tra dữ liệu trước buổi diễn tập.
4. Nếu local chưa có nội dung, các script `db:seed:cpp`, `db:seed:python`, `db:seed:dsa`, `db:seed:library` đã có trong repo. Chỉ chạy seed trước buổi diễn tập sau khi kiểm tra tác động; không reset hoặc sửa tiến độ giữa lượt demo.
5. Chuẩn bị một cuộc thi thật đang trong giờ mở, tài khoản đã đăng ký hoặc còn trong hạn đăng ký; chuẩn bị một màn lớp/race có dữ liệu nếu muốn giới thiệu phần mở rộng. Không dùng cuộc thi đã hết giờ rồi quy thành lỗi tính năng.
6. Máy Windows hiện đang dùng `GRADER_ADAPTER=mock`: dùng quiz để chứng minh chấm đáp án và tiến độ thật. Bài CODE vẫn demo editor/nộp nhưng phải nêu adapter; Judge0 cần dịch vụ đã cấu hình. Adapter `local` mới có trong code nhưng dành cho phát triển macOS, không chuyển sang nó trên Windows/production.
7. Video lớp học cần LiveKit; nếu chưa cấu hình, demo quản lý lớp/đua mà không hứa có video. Chuẩn bị hai browser profile nếu mở học viên và giáo viên song song.

## Phút 6–11: Live Demo 5 phút

| Khoảng trong demo | Thao tác                                                          | Kết quả cần quan sát                                                                                    |
| ----------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 0:00–0:40         | Mở `/lo-trinh`, chọn Path và đăng nhập học viên                   | Trang công khai dẫn vào luồng học thật                                                                  |
| 0:40–1:20         | Mở Room, xem lý thuyết/tài liệu, chỉ Room sau đang khóa           | Nội dung thực tế và quyền truy cập theo tiến độ                                                         |
| 1:20–2:20         | Mở quiz đã chuẩn bị, chọn đáp án và nộp                           | Có điểm/kết quả chấm server, không phụ thuộc mock/Judge0                                                |
| 2:20–2:50         | Quay về Room/Path, đối chiếu tiến độ và Room kế tiếp              | Mở khóa khi đã đáp ứng toàn bộ điều kiện; quiz không phải bài duy nhất thì không nói tự hoàn thành Room |
| 2:50–4:20         | Mở `/contests`, vào một cuộc thi thật đang mở và bắt đầu lượt     | Đồng hồ theo server, giao diện bài thi; tải lại không cấp thêm thời gian                                |
| 4:20–5:00         | Chỉ nhanh lớp học/race 3D đã chuẩn bị hoặc chuông/phản hồi report | Phần mở rộng đã merge; kết thúc demo đúng phút 11                                                       |

Không cố trình diễn mọi module trong 5 phút. Nếu quiz/contest mất thời gian, bỏ phần mở rộng cuối để giữ đủ Q&A. Thử tay từng bước trước buổi bảo vệ; đây là kịch bản chuẩn bị, không phải biên bản UAT đã thực hiện.

## Phút 11–16: Q&A

| Câu hỏi                                            | Căn cứ trả lời theo code hiện tại                                                                                    |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Room khóa có thể vượt qua bằng URL không?          | Server dùng canAccessRoom, kiểm tra Path/đăng ký/thứ tự và trạng thái nội dung; có test quyền                        |
| Tính năng report/thông báo đã xong chưa?           | #46/#47/#48 đã merge; report của giáo viên bị giới hạn sở hữu, phản hồi được lưu cùng thông báo và có dedupe         |
| Quiz và bài code chấm giống nhau không?            | Quiz chấm đáp án ở server; bài CODE qua mock/Judge0/local theo cấu hình, mock không thực thi code                    |
| Tự luận có phải AI chấm không?                     | Hiện đã có giáo viên xem ảnh, cho điểm và phản hồi; không tự tuyên bố Gemini đã triển khai                           |
| Thi thường, Đảo Kho Báu và race khác nhau thế nào? | Thi thường theo lịch/lượt; đảo theo chặng và top N; race có luật trả lời/timing/đội riêng trong code                 |
| Lớp học có video không?                            | Có tích hợp LiveKit; chỉ hoạt động khi đủ cấu hình, không bắt buộc cho mọi màn lớp                                   |
| Vì sao còn Epic mở trên board?                     | #24/#49 còn trạng thái quản trị/nghiệm thu, trong khi các task code con đã đóng; không đồng nhất hai loại trạng thái |
| Hồ sơ UAT/CR được ký chưa?                         | Mở bản xác nhận thật nếu nhóm đã hoàn thiện; checklist hiện hành ghi rõ những ô bản gốc vẫn trống                    |

## Dự phòng

- Mất mạng: dùng local và PDF offline. Video backup chỉ mở nếu đã quay thật; bộ hồ sơ gốc chưa có video.
- Monaco chậm: dùng Editor đơn giản. Quiz không phụ thuộc tải Monaco nên là nhánh demo ổn định.
- Contest hết lịch/lượt: dùng cuộc thi/tài khoản demo đã kiểm tra trước; không sửa DB hoặc đồng hồ giữa lượt.
- LiveKit/Judge0 chưa cấu hình: bỏ phần video/chạy code thực, nêu rõ cấu hình; không gọi module khác đang chạy là chưa hoàn thành.
- Nếu được hỏi chi tiết nghiệm thu/phê duyệt: dùng `validation-checklist.md` và tài liệu thật; không lặp các mục này trên mọi slide tính năng.
