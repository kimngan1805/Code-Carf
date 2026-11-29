# Code Carf — Hồ sơ bảo vệ issue #128

Nhóm 02 · Quản trị dự án phần mềm (5) · VKU

Giảng viên: TS. Nguyễn Thanh Tuấn.

Bản cập nhật ngày 2026-11-30; đối chiếu main 4859b5c. Số liệu và phạm vi kiểm tra nằm trong evidence.json.

**Lịch bảo vệ: 6 phút slide + 5 phút Live Demo + 5 phút Q&A = 16 phút.**

Tính năng được ghi theo code và PR đã merge. Trạng thái issue quản trị và hồ sơ ký/nghiệm thu được tách riêng; không đồng nhất chúng với phần mềm chưa triển khai.

---

## I. Nội dung thuyết trình — 10 slide / 6 phút

## Code Carf — báo cáo bảo vệ theo code hiện tại

Bằng chứng ngày 2026-11-30; commit 4859b5c7a7b4a1d93bab2bfcaa53eb6d9ea1bdd6.

Nội dung sản phẩm được đối chiếu với main và PR đã merge. Các xác nhận hành chính/nghiệm thu được theo dõi riêng trong validation-checklist.md.

---

### 1. Code Carf · Học tập và thi lập trình (0:20)

- Nguyễn Ánh Kim Ngân — Project Lead · Trần Đình Quang — Technical Lead.
- Nguyễn Nhã Quỳnh Nhi — Backend · Hồ Ngọc Sơn — Frontend · Phan Thanh Phúc — QA/Test.
- Pathway 1 theo hồ sơ nhóm · GVHD: TS. Nguyễn Thanh Tuấn.

**Ghi chú người nói:** Giới thiệu tên sản phẩm và nhóm theo Charter/PDF đã cung cấp. Vai trò chuẩn không có nghĩa mỗi người chỉ làm một lớp kỹ thuật. Bản trình bày đã cập nhật theo main ngày 2026-11-30.

- Bằng chứng: supplied-evidence.md
- Bằng chứng: evidence.json

---

### 2. Một nền tảng cho trọn luồng học (0:35)

- Người học đã có lộ trình, bài học, tài liệu, bài tập và phản hồi trên cùng hệ thống.
- Giảng viên đã soạn nội dung, quản lý lớp, chấm tự luận và theo dõi hoạt động thi.
- Luồng giá trị đã hình thành: khám phá → học và luyện tập → thi đấu → tiến độ, thành tích.

**Ghi chú người nói:** Dùng Business Case trong Charter: giảm phân tán công cụ và công sức đối chiếu. Mô tả chức năng đã triển khai; không thêm số người dùng hay mức tiết kiệm thời gian không có dữ liệu.

- Bằng chứng: current-state.md
- Bằng chứng: supplied-evidence.md

---

### 3. Kiến trúc và phân rã công việc (0:45)

- Next.js 16 / React 19 / TypeScript → service → repository → Prisma/PostgreSQL.
- Render và Supabase cho triển khai/lưu trữ; Three.js cho cảnh đua 3D; LiveKit hỗ trợ video theo cấu hình.
- Hồ sơ WBS đã phân rã 11 nhánh / 36 gói; các phần mở rộng mới được truy vết bằng issue và PR.

**Ghi chú người nói:** Kiến trúc lấy từ code và package.json hiện tại. WBS 11/36 là baseline của hồ sơ đã cung cấp, không tuyên bố tài liệu đó đã tự bao phủ các mở rộng lớp học/đua code. Video chỉ hoạt động khi có cấu hình LiveKit.

- Bằng chứng: ../../package.json
- Bằng chứng: ../../prisma/schema.prisma
- Bằng chứng: current-state.md

---

### 4. Lộ trình học đã có nội dung và tương tác (0:45)

- Khám phá Path công khai, đăng ký học, đọc lý thuyết/video và mở tài liệu PDF/PPTX/DOCX.
- Trắc nghiệm được chấm tự động; bài code có editor; tự luận có upload ảnh và giáo viên chấm/phản hồi.
- Tiến độ, điều kiện mở Room kế tiếp, XP, streak, huy hiệu và lịch sử bài nộp đã được nối với luồng học.
- Đã có bộ seed C++, Python, cấu trúc dữ liệu và kho tài liệu dùng lại cho giáo viên.

**Ghi chú người nói:** Các phần này đã merge qua #175/#178/#180/#182/#184. Trắc nghiệm chấm đáp án thật ở server, độc lập adapter chấm code. Chấm tự luận hiện có giáo viên thực hiện; không nói Gemini đã chấm tự động.

- Bằng chứng: current-state.md
- Bằng chứng: https://github.com/kimngan1805/Code-Carf/pull/178
- Bằng chứng: https://github.com/kimngan1805/Code-Carf/pull/184

---

### 5. Thi tính giờ, lớp học và đua code (0:40)

- Cuộc thi thật đã có đăng ký, giờ server, lượt làm bài và bảng xếp hạng.
- Đảo Kho Báu C++ đã có chặng thi, thời hạn từng chặng và quy tắc chọn top N đi tiếp.
- Lớp học theo Path và đua code 3D đã có chế độ cá nhân/đội, lời mời và bảng thành tích.
- Lượt đua độc lập đã được nối với trang cuộc thi; không còn chỉ là khung minh họa giao diện.

**Ghi chú người nói:** Đối chiếu các PR #185/#187/#190/#192/#194 đã merge, không lấy nhánh đang mở làm tính năng hoàn thành. Việc vào thi vẫn phụ thuộc dữ liệu lịch, đăng ký và điều kiện truy cập; khả năng thực thi code phụ thuộc adapter.

- Bằng chứng: current-state.md
- Bằng chứng: https://github.com/kimngan1805/Code-Carf/pull/187
- Bằng chứng: https://github.com/kimngan1805/Code-Carf/pull/194

---

### 6. Hybrid và số liệu thực thi hiện tại (0:40)

- Nhóm đã kết hợp mốc quản trị của học phần với GitHub Issues, Projects và Pull Requests.
- Snapshot 2026-11-30: 80/121 issue đã đóng; có cả Epic và hồ sơ trong tổng số này.
- Trong 7 ngày trước snapshot, repository đã merge 19 PR, tính mọi nhánh đích.
- Baseline hồ sơ 260 SP là số liệu kế hoạch; không dùng số PR hoặc tỷ lệ đóng issue để thay Velocity.

**Ghi chú người nói:** Cửa sổ và danh sách PR được lưu trong evidence.json. Lịch sử 19/11 vẫn được giữ ở previousSnapshot, không trộn với số hiện tại. Epic mở có thể chỉ chờ nghiệm thu/đóng trạng thái dù task con đã merge.

- Bằng chứng: evidence.json
- Bằng chứng: current-state.md
- Bằng chứng: https://github.com/users/kimngan1805/projects/2

---

### 7. Tích hợp thay đổi và bài học quản trị (0:40)

- Nhóm đã ghép luồng học, report, thông báo và huy hiệu qua các PR; #158/#162/#164 đều đã merge.
- Xung đột kiểu Notification và phản hồi report đã được xử lý trong commit đối chiếu trên main.
- Các mở rộng mới đã có issue/PR riêng; phạm vi sản phẩm hiện tại rộng hơn baseline CR-03 cũ.
- Bài học: cập nhật đồng thời code, dữ liệu, hồ sơ và kịch bản demo khi phạm vi thay đổi.

**Ghi chú người nói:** Không tiếp tục nói report/thông báo còn chờ merge. Phần kỹ thuật tích hợp đã hoàn thành. Chữ ký và quyết định CR là chứng cứ quản trị riêng: theo dõi ở checklist nội bộ, không dùng chúng để gán nhầm chức năng là chưa làm.

- Bằng chứng: current-state.md
- Bằng chứng: evidence.json
- Bằng chứng: https://github.com/kimngan1805/Code-Carf/commit/51f5ae4

---

### 8. Chất lượng và kiểm soát truy cập (0:35)

- Bản main 4859b5c: 1125 test đạt / 142 file; 3 test skip được ghi rõ.
- Kết quả lint, typecheck, build và phạm vi chạy test được ghi rõ theo lần kiểm tra.
- Test đã bao phủ quyền sở hữu, khóa Room, report/thông báo, trắc nghiệm, lớp học và luật đua.
- Kết quả kỹ thuật được tách khỏi UAT của stakeholder và kết quả diễn tập.

**Ghi chú người nói:** Đọc trạng thái từng check trong evidence.json; không tuyên bố local PASS nếu lần chạy còn lỗi hoặc bị skip. Số test không phải coverage hay chứng minh không có lỗi. CI riêng của commit nằm trong bằng chứng GitHub.

- Bằng chứng: evidence.json
- Bằng chứng: current-state.md
- Bằng chứng: ../../.github/workflows/ci.yml

---

### 9. Rubric và bằng chứng bàn giao (0:35)

- Rubric học phần: kế hoạch 30% · phương pháp luận 20% · thực thi 30% · trình bày/demo 20%.
- Nhóm đã có bộ Charter, WBS, rủi ro, Retro, CR, báo cáo, kịch bản UAT và slide.
- Bảng tự đánh giá đã liên kết từng tiêu chí với code, hồ sơ và kết quả kiểm tra.
- Bản nộp cuối được đối chiếu riêng với xác nhận stakeholder và các mục ký/phê duyệt trong hồ sơ.

**Ghi chú người nói:** Các file nguồn trong bangchung không đổi hash so với lần đọc trước; kết quả/chữ ký trong mẫu không được tự điền. Điểm chính thức của nhóm cần nhóm chốt, không tự tăng/giảm bằng cách đếm tính năng. Dành chi tiết giấy tờ cho appendix thay vì lặp cảnh báo trên slide sản phẩm.

- Bằng chứng: rubric.md
- Bằng chứng: validation-checklist.md
- Bằng chứng: course-requirements.md

---

### 10. Demo trọn luồng, đúng 5 phút (0:25)

- Path → Room → trắc nghiệm/kết quả → tiến độ; sau đó vào cuộc thi và quan sát đồng hồ.
- Tùy dữ liệu đã chuẩn bị, mở nhanh lớp học hoặc đua 3D để giới thiệu phần mở rộng.
- URL: https://code-carf.onrender.com · dự phòng: bản local và PDF offline.
- Kết thúc slide ở phút 6, demo ở phút 11; dành phút 11–16 cho Hội đồng.

**Ghi chú người nói:** Xem demo.md cho tài khoản, dữ liệu và bước kiểm tra trước buổi bảo vệ. Trên máy Windows hiện tại dùng mock cho bài code; chọn quiz để chứng minh kết quả chấm thật mà không phụ thuộc Judge0. Không bật local adapter dành cho macOS trên Windows.

- Bằng chứng: demo.md
- Bằng chứng: current-state.md

---

## II. Bảng tự đánh giá theo Rubric

## Tự đánh giá theo Rubric — cập nhật code 30/11/2026

Nguồn tiêu chí: mục 7 `Project-Guidelines.md`. Nguồn trạng thái sản phẩm: `current-state.md`, `evidence.json`, code/PR đã merge trên main. Đồ án chiếm 50% điểm học phần; bốn trọng số dưới đây chỉ áp trên điểm đồ án.

### Bằng chứng theo bốn thành phần

| Thành phần chính thức          | Trọng số | Điểm tối đa | Tự rà soát theo bằng chứng hiện tại                                                                                                      | Phần nhóm hoàn thiện khi nộp                                                       | Điểm nhóm chốt  |
| ------------------------------ | -------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | --------------- |
| Kế hoạch đầy đủ và khả thi     | 30%      | 3.0         | Có Charter, WBS 11/36, risk register và baseline theo hồ sơ đã cung cấp; backlog mở rộng được truy vết bằng issue/PR                     | Đồng bộ baseline với phạm vi đã bổ sung; hoàn thiện chỉ tiêu/chữ ký có thật        | Nhóm điền / 3.0 |
| Phương pháp luận phù hợp       | 20%      | 2.0         | Báo cáo đã giải thích Hybrid; có GitHub Board và nội dung Retro/4Ls                                                                      | Liên kết biên bản họp thật, lý do điều chỉnh kế hoạch và phân công thuyết trình    | Nhóm điền / 2.0 |
| Bằng chứng thực thi thực tế    | 30%      | 3.0         | Luồng học, quiz, tự luận, thông báo, huy hiệu, thi theo chặng, lớp học và race đã merge; số liệu PR/test/CI cập nhật trong evidence.json | Đính kèm nguồn board/Burndown, peer approval, hồ sơ CR và kết quả test đúng commit | Nhóm điền / 3.0 |
| Thuyết trình, Live Demo và Q&A | 20%      | 2.0         | Có 10 slide/6 phút, demo/5 phút, Q&A/5 phút, bản Word/Markdown/PDF và phương án local                                                    | Nhóm diễn tập, xác nhận dữ liệu và môi trường demo, thống nhất điểm sau rà soát    | Nhóm điền / 2.0 |

**Đã bỏ điểm đề xuất 5.6/10 của bản cũ.** Đây là ước lượng sơ bộ của người soạn khi dữ liệu còn cũ, chưa được nhóm xác nhận; không phải điểm của nhóm hoặc Hội đồng. Không tự nâng điểm theo số feature/test mới. Bảng hiện tại đánh giá bằng chứng và dành cột điểm để nhóm chốt theo Rubric.

Nếu điền theo điểm tối đa 3–2–3–2, tổng là tổng bốn hàng, không áp trọng số lần nữa. Nếu nhóm chấm từng thành phần trên thang 10 thì tính `0.30 × kế hoạch + 0.20 × phương pháp + 0.30 × thực thi + 0.20 × trình bày`.

### Cổng chân thực và hồ sơ nghiệm thu

Yêu cầu chính thức là Pass/Fail cho lịch sử dự án thật, sản phẩm HTTPS/APK, stakeholder/UAT và biến cố quản lý. Nếu được đánh giá không đạt thì điểm đồ án tối đa 5.0/10. Bộ này không tự kết luận thay Hội đồng.

URL sản phẩm đã có trong hồ sơ; code đã triển khai và kết quả kiểm tra kỹ thuật được ghi theo commit. Các bản gốc về chữ ký, UAT và phê duyệt vẫn cần nhóm hoàn thiện theo `validation-checklist.md`. Các việc này được tách khỏi trạng thái code: #47/#48/#23 đã hoàn thành phần triển khai, không tiếp tục liệt kê là thiếu chức năng.

---

## III. Kịch bản Live Demo, Q&A và dự phòng

## Kịch bản bảo vệ theo code hiện tại — 30/11/2026

Tổng thời lượng **16 phút = 6 phút slide + 5 phút Live Demo + 5 phút Q&A**. Nội dung lấy từ main trong `evidence.json`; phần ký/nghiệm thu theo checklist riêng. Không dùng các dòng “chưa có code” của snapshot 19/11 cho tính năng nay đã merge.

### Phút 0–6: thuyết trình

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

### Chuẩn bị bản chạy và dữ liệu

1. Chốt bản main và kiểm tra URL `https://code-carf.onrender.com`; chuẩn bị sẵn localhost làm dự phòng. File `evidence.json` ghi commit được đối chiếu, không khẳng định production tự trùng commit này nếu chưa kiểm tra.
2. Local: Node 22, npm; bật Docker/PostgreSQL, `npm ci`, `npm run db:deploy`, `npx prisma generate`, rồi `npm run dev` hoặc build/start. Không thay `.env` bằng file mẫu và không đưa mật khẩu/token lên slide.
3. Chọn một Path đã publish, có Room lý thuyết/tài liệu và một quiz ngắn. Dùng học viên demo chưa hoàn thành Room đó; Room sau còn khóa để quan sát mở khóa. Kiểm tra dữ liệu trước buổi diễn tập.
4. Nếu local chưa có nội dung, các script `db:seed:cpp`, `db:seed:python`, `db:seed:dsa`, `db:seed:library` đã có trong repo. Chỉ chạy seed trước buổi diễn tập sau khi kiểm tra tác động; không reset hoặc sửa tiến độ giữa lượt demo.
5. Chuẩn bị một cuộc thi thật đang trong giờ mở, tài khoản đã đăng ký hoặc còn trong hạn đăng ký; chuẩn bị một màn lớp/race có dữ liệu nếu muốn giới thiệu phần mở rộng. Không dùng cuộc thi đã hết giờ rồi quy thành lỗi tính năng.
6. Máy Windows hiện đang dùng `GRADER_ADAPTER=mock`: dùng quiz để chứng minh chấm đáp án và tiến độ thật. Bài CODE vẫn demo editor/nộp nhưng phải nêu adapter; Judge0 cần dịch vụ đã cấu hình. Adapter `local` mới có trong code nhưng dành cho phát triển macOS, không chuyển sang nó trên Windows/production.
7. Video lớp học cần LiveKit; nếu chưa cấu hình, demo quản lý lớp/đua mà không hứa có video. Chuẩn bị hai browser profile nếu mở học viên và giáo viên song song.

### Phút 6–11: Live Demo 5 phút

| Khoảng trong demo | Thao tác                                                          | Kết quả cần quan sát                                                                                    |
| ----------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 0:00–0:40         | Mở `/lo-trinh`, chọn Path và đăng nhập học viên                   | Trang công khai dẫn vào luồng học thật                                                                  |
| 0:40–1:20         | Mở Room, xem lý thuyết/tài liệu, chỉ Room sau đang khóa           | Nội dung thực tế và quyền truy cập theo tiến độ                                                         |
| 1:20–2:20         | Mở quiz đã chuẩn bị, chọn đáp án và nộp                           | Có điểm/kết quả chấm server, không phụ thuộc mock/Judge0                                                |
| 2:20–2:50         | Quay về Room/Path, đối chiếu tiến độ và Room kế tiếp              | Mở khóa khi đã đáp ứng toàn bộ điều kiện; quiz không phải bài duy nhất thì không nói tự hoàn thành Room |
| 2:50–4:20         | Mở `/contests`, vào một cuộc thi thật đang mở và bắt đầu lượt     | Đồng hồ theo server, giao diện bài thi; tải lại không cấp thêm thời gian                                |
| 4:20–5:00         | Chỉ nhanh lớp học/race 3D đã chuẩn bị hoặc chuông/phản hồi report | Phần mở rộng đã merge; kết thúc demo đúng phút 11                                                       |

Không cố trình diễn mọi module trong 5 phút. Nếu quiz/contest mất thời gian, bỏ phần mở rộng cuối để giữ đủ Q&A. Thử tay từng bước trước buổi bảo vệ; đây là kịch bản chuẩn bị, không phải biên bản UAT đã thực hiện.

### Phút 11–16: Q&A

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

### Dự phòng

- Mất mạng: dùng local và PDF offline. Video backup chỉ mở nếu đã quay thật; bộ hồ sơ gốc chưa có video.
- Monaco chậm: dùng Editor đơn giản. Quiz không phụ thuộc tải Monaco nên là nhánh demo ổn định.
- Contest hết lịch/lượt: dùng cuộc thi/tài khoản demo đã kiểm tra trước; không sửa DB hoặc đồng hồ giữa lượt.
- LiveKit/Judge0 chưa cấu hình: bỏ phần video/chạy code thực, nêu rõ cấu hình; không gọi module khác đang chạy là chưa hoàn thành.
- Nếu được hỏi chi tiết nghiệm thu/phê duyệt: dùng `validation-checklist.md` và tài liệu thật; không lặp các mục này trên mọi slide tính năng.

---

## IV. Đối chiếu code và trạng thái task

## Trạng thái sản phẩm dùng cho bảo vệ — 30/11/2026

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

### Sửa các nhận định cũ

- Không còn ghi #47/#48/#23 là code “chưa xong/chờ merge”: các PR tương ứng đã merge và issue con đã đóng.
- Epic #24/#49 vẫn mở trên board nhưng task con đã đóng; cần nghiệm thu/đóng Epic, không quy thành thiếu module.
- #128 vẫn mở là việc hoàn thiện hồ sơ/rà soát, không đồng nghĩa các file slide/Word/Markdown chưa tồn tại; PR #161 đã merge, bản này là lần cập nhật mới.
- #174/#176/#179/#181/#183/#186/#189/#191/#193 đã đóng. Các thông tin “chỉ có giao diện mẫu”, “chưa có quiz/tài liệu/lớp học/đua thật” không còn phản ánh main hiện tại.
- Snapshot mới có **80/121 issue đóng, 41 mở**; tổng bao gồm Epic và hồ sơ. **19 PR merge** trong cửa sổ bảy ngày trước snapshot, mọi nhánh đích; danh sách và thời điểm nằm trong `evidence.json`.
- Số 704 test, 61/105 issue và cửa sổ 12–18/11 là snapshot cũ; chuyển sang `previousSnapshot`, không dùng như số hiện tại.
- Bỏ điểm 5.6 do người soạn ước lượng ở bản cũ khỏi bảng điểm hiện hành: chưa được nhóm xác nhận và không phải kết quả Hội đồng. Bản mới giữ Rubric chính thức và bằng chứng theo từng thành phần để nhóm chốt điểm.

### Cấu hình cần phân biệt với tính năng đã viết

- `GRADER_ADAPTER=mock` trên máy hiện tại: mô phỏng nộp/chấm code. Code đã có adapter Judge0 và adapter local; adapter local dùng cho phát triển trên macOS, không dùng trên Windows/production. Không tự đổi adapter khi cập nhật tài liệu.
- Quiz chấm đáp án ở server, không phụ thuộc adapter chấm code; có thể dùng để demo điểm/tiến độ thật trên Windows.
- Lớp học vẫn dùng được khi thiếu LiveKit; video cần `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`. Local hiện chưa cấu hình video.
- Các seed/lịch thi phải chuẩn bị trước demo. Có code đăng ký không có nghĩa mọi contest trong DB đang mở hoặc tài khoản nào cũng đủ điều kiện.
- URL triển khai: `https://code-carf.onrender.com`. Khả năng truy cập từ môi trường trợ lý và thông tin UAT lưu riêng; không biến một lỗi truy cập mạng thành kết luận tính năng chưa triển khai.

Chi tiết kiểm tra local, kết quả CI, số migration và môi trường tại lần cập nhật được lưu ở `evidence.json`. Phần ký/phê duyệt và nghiệm thu xem `validation-checklist.md`.

Lần chạy mới: **1.125 test đạt, 3 skip, 142 file đạt** trên PostgreSQL local đã cập nhật **36 migration**. Ba ca trong `hai-au.test.ts` được skip vì kho đề Đảo Kho Báu riêng không có trong bản checkout, theo `hasPrivateIsland`; đây không phải lỗi test bị bỏ qua thủ công để làm xanh kết quả. Khi demo nội dung đảo thật, cần bộ đề mà nhóm sử dụng; không tự bổ sung đáp án riêng tư vào slide/repo.

---

## V. Phụ lục rà soát hồ sơ nghiệm thu

## Phần rà soát riêng trước khi nộp — không phải danh sách code chưa làm

Ngày đối chiếu: 30/11/2026. Tất cả file trong `bangchung` giữ nguyên hash so với lần đọc trước; các ghi nhận dưới đây về hồ sơ gốc vẫn còn hiệu lực. Không dùng trạng thái giấy tờ để gán nhầm module đã merge là chưa hoàn thành.

| Mục            | Đã có                                                     | Việc nhóm cần xác nhận                                                                                |
| -------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Nhóm/vai trò   | Nhóm 02, QLDA (5), năm thành viên và vai trò theo Charter | Chốt người nói từng slide; không cần trình bày “chưa có danh sách” nữa                                |
| Pathway/Hybrid | PDF đã ghi Pathway 1; báo cáo mô tả Hybrid                | Diễn đạt chính xác đề tài/học phần song hành theo hướng dẫn                                           |
| WBS            | 11 nhánh/36 gói trong hồ sơ baseline                      | Đồng bộ thêm các mở rộng đã merge, không tuyên bố WBS cũ đã tự cập nhật                               |
| CR-03          | Có nội dung cắt scope trong tài liệu lịch sử              | F11/F10-3 và các mở rộng nay đã có code; cập nhật quyết định/phạm vi thực tế cùng người/ngày duyệt    |
| Charter        | Có 13 mục, URL và trách nhiệm                             | Bản nguồn vẫn Draft; bổ sung chỉ tiêu SMART và chữ ký/ngày thực tế                                    |
| Risk Register  | Có R01–R09                                                | Hoàn thiện đợt 1, đối chiếu mốc commit và mô tả R01–R10; cập nhật rủi ro review                       |
| Retro          | Có 4Ls và bài học                                         | Bổ sung thông tin cuộc họp thật nếu nhóm đã có                                                        |
| UAT            | Có 12 kịch bản và mẫu sign-off                            | File nguồn vẫn để trống kết quả/quyết định/chữ ký; đính kèm xác nhận thật của stakeholder             |
| GitHub         | Có PR/CI và tính năng đã merge                            | Branch Protection vẫn tắt tại lần đọc API; đây là policy cần chủ repo xử lý, không phải lỗi tính năng |
| Diễn tập       | Có lịch 6+5+5 và kịch bản dự phòng                        | Ghi kết quả buổi chạy thử và video backup thực tế; không dựng ngày họp/chữ ký                         |

Điều kiện Cổng chân thực và trần điểm 5.0/10 vẫn theo hướng dẫn học phần; không tự tuyên bố Pass/Fail thay Hội đồng. Việc chưa nhận sign-off không phủ nhận code/kiểm thử đã hoàn thành. Không bắt buộc đưa nguyên checklist này lên slide chính; dùng khi nhóm rà soát/nộp hồ sơ hoặc Hội đồng hỏi bằng chứng.
