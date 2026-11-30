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

### 1. Code Carf · Kết quả thực hiện của Nhóm 02 (0:20)

- Nguyễn Ánh Kim Ngân — Project Lead · Trần Đình Quang — Technical Lead.
- Nguyễn Nhã Quỳnh Nhi — Backend · Hồ Ngọc Sơn — Frontend · Phan Thanh Phúc — QA/Test.
- Pathway 1 theo hồ sơ nhóm · GVHD: TS. Nguyễn Thanh Tuấn.

**Ghi chú người nói:** Kính thưa thầy và Hội đồng, nhóm 02 xin trình bày kết quả dự án Code Carf theo Pathway 1. Năm thành viên phối hợp ở các vai trò quản lý, kỹ thuật, backend, frontend và kiểm thử. Báo cáo tập trung vào sản phẩm tích hợp và cách cả nhóm tổ chức thực hiện.

- Bằng chứng: supplied-evidence.md
- Bằng chứng: evidence.json

---

### 2. Vấn đề thực tế và Business Case (0:35)

- Việc học lập trình thường tách rời nội dung, bài tập, thi đấu và theo dõi tiến độ.
- Nhóm xây dựng nền tảng kết nối học viên, giảng viên và quản trị viên.
- Giá trị hướng tới: liền mạch từ học và luyện tập đến thi đấu, phản hồi và thành tích.

**Ghi chú người nói:** Bài toán nhóm lựa chọn là sự phân tán trong quá trình học lập trình: người học chuyển giữa nhiều công cụ, còn giảng viên phải đối chiếu nội dung và kết quả. Code Carf kết nối các bước này trong cùng hệ thống. Nhóm hướng tới một luồng sử dụng thống nhất; nhóm chưa dùng số liệu tiết kiệm thời gian hay người dùng để khẳng định hiệu quả khi chưa có đo lường.

- Bằng chứng: current-state.md
- Bằng chứng: supplied-evidence.md

---

### 3. Kiến trúc và WBS của nhóm (0:45)

- Next.js 16 / React 19 / TypeScript → service → repository → Prisma/PostgreSQL.
- Render và Supabase cho triển khai/lưu trữ; Three.js cho cảnh đua 3D; LiveKit hỗ trợ video theo cấu hình.
- Hồ sơ WBS đã phân rã 11 nhánh / 36 gói; các phần mở rộng mới được truy vết bằng issue và PR.

**Ghi chú người nói:** Nhóm thống nhất kiến trúc Next.js, React và TypeScript, tách xử lý nghiệp vụ và truy cập dữ liệu qua Prisma với PostgreSQL. Render và Supabase phục vụ triển khai và lưu trữ; các phần mở rộng có Three.js và LiveKit theo cấu hình. WBS ban đầu gồm 11 nhánh và 36 gói công việc, làm cơ sở phân công. Những mở rộng sau đó được theo dõi qua issue và pull request; WBS baseline cần được đối chiếu lại với phạm vi bàn giao cuối.

- Bằng chứng: ../../package.json
- Bằng chứng: ../../prisma/schema.prisma
- Bằng chứng: current-state.md

---

### 4. Cách nhóm tổ chức và phối hợp (0:35)

- Kết hợp các mốc hồ sơ của học phần với chu kỳ phát triển và phản hồi theo hướng Hybrid.
- Phân công qua Issues/Projects; tích hợp thay đổi qua Pull Requests và CI.
- Phối hợp giao diện, nghiệp vụ, dữ liệu và kiểm thử để bàn giao luồng hoàn chỉnh.

**Ghi chú người nói:** Nhóm sử dụng cách tiếp cận Hybrid: giữ các mốc hồ sơ của học phần và chia nhỏ việc phát triển qua GitHub. Các thành viên phối hợp ở giao diện, nghiệp vụ, dữ liệu và kiểm thử, sau đó tích hợp qua pull request. Vì vậy, kết quả được trình bày theo luồng sản phẩm chung, không quy một module cho riêng một người hoặc dùng số commit cá nhân làm thước đo hoàn thành.

- Bằng chứng: evidence.json
- Bằng chứng: current-state.md
- Bằng chứng: https://github.com/users/kimngan1805/projects/2

---

### 5. Chỉ số thực thi của toàn repository (0:40)

- Toàn repository tại 2026-11-30: 80/121 issue đã đóng, gồm cả Epic và hồ sơ.
- PR Throughput toàn repository: 19 PR đã merge trong cửa sổ 7 ngày của snapshot, gồm mọi nhánh đích.
- Velocity và Burndown cần lịch sử SP theo sprint; baseline 260 SP là kế hoạch, không phải kết quả thực thi.

**Ghi chú người nói:** Đây là số liệu của toàn bộ repository và tất cả thành viên, không lọc theo tài khoản cá nhân. Tại snapshot ngày 30 tháng 11, có 80 trên 121 issue đóng và 19 pull request được merge trong cửa sổ bảy ngày đã ghi nhận. Các chỉ số thể hiện hoạt động phối hợp, không tương đương phần trăm hoàn thành. Với Velocity và Burndown, nhóm cần đối chiếu lịch sử story point theo sprint; không dùng số PR để thay thế hoặc tự tạo biểu đồ khi thiếu dữ liệu.

- Bằng chứng: evidence.json
- Bằng chứng: current-state.md
- Bằng chứng: https://github.com/users/kimngan1805/projects/2

---

### 6. Thách thức tích hợp và kiểm soát phạm vi (0:40)

- Các luồng học, thi, report, thông báo và thành tích cùng thay đổi trên hệ thống dùng chung.
- Nhóm đã xử lý xung đột Notification và tích hợp phản hồi report trên main.
- Mở rộng lớp học/đua code được truy vết bằng issue và PR; hồ sơ thay đổi cần khớp phạm vi cuối.

**Ghi chú người nói:** Thách thức nổi bật là tích hợp các phần phát triển đồng thời trên dữ liệu và nghiệp vụ dùng chung. Ví dụ, nhóm đã xử lý xung đột liên quan Notification và kết nối phản hồi report với thông báo. Khi mở rộng sang lớp học và đua code, nhóm theo dõi thay đổi qua issue và PR. Bài học quản trị ở đây là mỗi thay đổi cần được đối chiếu cả mã nguồn, migration, kiểm thử và hồ sơ phạm vi, thay vì chỉ xác nhận từng màn hình riêng lẻ.

- Bằng chứng: current-state.md
- Bằng chứng: evidence.json
- Bằng chứng: https://github.com/kimngan1805/Code-Carf/commit/51f5ae4

---

### 7. Kết quả sản phẩm và kiểm thử chung (0:50)

- Luồng học: Path → Room → tài liệu/quiz/code/tự luận → tiến độ, XP và thành tích.
- Giảng viên có soạn nội dung, kho tài liệu dùng lại, chấm tự luận và quản lý lớp.
- Thi đấu có giờ server, xếp hạng, Đảo Kho Báu theo chặng và đua code cá nhân/đội.
- Suite kiểm thử chung: 1125 test đạt, 3 skip / 142 file; lint, typecheck và build đạt.

**Ghi chú người nói:** Kết quả chung là một hệ thống đã nối các luồng của người học và giảng viên. Học viên truy cập lộ trình, học nội dung, làm bài và theo dõi tiến độ; giảng viên soạn tài liệu, chấm tự luận và quản lý lớp. Thi đấu có đồng hồ server, xếp hạng cùng các chế độ mở rộng. Suite kiểm thử của toàn dự án chạy trên bản main đối chiếu có 1.125 test đạt và ba ca skip do thiếu bộ đề riêng. Đây là kết quả chạy bộ test chung trên local, không phải số test của một thành viên hay kết quả UAT; adapter chấm code và video còn phụ thuộc cấu hình môi trường.

- Bằng chứng: current-state.md
- Bằng chứng: https://github.com/kimngan1805/Code-Carf/pull/178
- Bằng chứng: https://github.com/kimngan1805/Code-Carf/pull/184
- Bằng chứng: https://github.com/kimngan1805/Code-Carf/pull/187
- Bằng chứng: https://github.com/kimngan1805/Code-Carf/pull/194
- Bằng chứng: evidence.json
- Bằng chứng: ../../.github/workflows/ci.yml

---

### 8. UAT và bằng chứng nghiệm thu (0:35)

- Hồ sơ nhóm đã có 12 kịch bản UAT và mẫu sign-off.
- Luồng cần nghiệm thu: học, mở khóa Room, làm bài, thi tính giờ và thao tác giảng viên.
- Bản hồ sơ được cung cấp còn trống kết quả/chữ ký; chưa có căn cứ kết luận stakeholder đã chấp nhận.

**Ghi chú người nói:** Về nghiệm thu, nhóm đã chuẩn bị 12 kịch bản UAT và mẫu sign-off. Các luồng quan trọng cần stakeholder xác nhận gồm học, mở khóa, làm bài, thi tính giờ và thao tác giảng viên. Trong bộ hồ sơ đang được đối chiếu, phần kết quả và chữ ký còn trống, nên nhóm chưa trình bày đây là nghiệm thu đã đạt. Kết quả kiểm thử kỹ thuật vừa nêu được ghi nhận riêng; phần UAT cần bổ sung xác nhận thực tế của stakeholder.

- Bằng chứng: rubric.md
- Bằng chứng: validation-checklist.md
- Bằng chứng: course-requirements.md

---

### 9. Ba bài học phối hợp của nhóm (0:35)

- Thống nhất hợp đồng dữ liệu và quyền truy cập trước khi ghép các module.
- Kiểm tra luồng hoàn chỉnh sau tích hợp, thay vì chỉ kiểm tra từng màn hình.
- Cập nhật phạm vi, hồ sơ và dữ liệu demo cùng với thay đổi của sản phẩm.

**Ghi chú người nói:** Nhóm rút ra ba bài học. Thứ nhất, cần thống nhất hợp đồng dữ liệu và quyền truy cập để các phần phát triển đồng thời ghép được với nhau. Thứ hai, kiểm thử phải đi theo luồng hoàn chỉnh, vì một màn hình chạy được chưa bảo đảm trải nghiệm từ đầu đến cuối. Thứ ba, hồ sơ và dữ liệu demo cần cập nhật cùng sản phẩm, để trạng thái issue, phạm vi báo cáo và kết quả trình diễn không lệch nhau.

- Bằng chứng: current-state.md
- Bằng chứng: supplied-evidence.md

---

### 10. Live Demo · Luồng giá trị chung của sản phẩm (0:25)

- Demo 5 phút: học/làm quiz → tiến độ → cuộc thi tính giờ; mở nhanh màn giảng viên đã chuẩn bị.
- URL: https://code-carf.onrender.com; chuẩn bị local chạy được và video backup thực tế.
- 6 phút trình bày + 5 phút demo + 5 phút Hội đồng phản biện.

**Ghi chú người nói:** Tiếp theo, nhóm xin demo luồng chung của sản phẩm trong năm phút: học viên vào lộ trình, làm quiz, xem tiến độ rồi vào cuộc thi có tính giờ. Nếu còn thời gian, nhóm mở màn giảng viên để thấy hai vai trò cùng làm việc trên một hệ thống. Nhóm sử dụng dữ liệu đã chuẩn bị và phương án dự phòng đã diễn tập, sau đó dành năm phút cho Hội đồng phản biện.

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

## Kịch bản bảo vệ kết quả chung của nhóm — 30/11/2026

Tổng thời lượng **16 phút = 6 phút slide + 5 phút Live Demo + 5 phút Q&A**. Nội dung lấy từ main trong `evidence.json`; phần ký/nghiệm thu theo checklist riêng. Không dùng các dòng “chưa có code” của snapshot 19/11 cho tính năng nay đã merge.

### Phút 0–6: lời thuyết trình của nhóm

Các chỉ số issue/PR lấy toàn repository, không lọc theo tác giả. Số test là kết quả chạy suite chung trên bản main đối chiếu. Không dùng số commit hoặc task cá nhân để đại diện kết quả nhóm. Snapshot giữ ngày 30/11/2026, không tự cập nhật theo thời điểm mở slide.

#### Slide 1 — Code Carf · Kết quả thực hiện của Nhóm 02 (0:00–0:20)

Kính thưa thầy và Hội đồng, nhóm 02 xin trình bày kết quả dự án Code Carf theo Pathway 1. Năm thành viên phối hợp ở các vai trò quản lý, kỹ thuật, backend, frontend và kiểm thử. Báo cáo tập trung vào sản phẩm tích hợp và cách cả nhóm tổ chức thực hiện.

#### Slide 2 — Vấn đề thực tế và Business Case (0:20–0:55)

Bài toán nhóm lựa chọn là sự phân tán trong quá trình học lập trình: người học chuyển giữa nhiều công cụ, còn giảng viên phải đối chiếu nội dung và kết quả. Code Carf kết nối các bước này trong cùng hệ thống. Nhóm hướng tới một luồng sử dụng thống nhất; nhóm chưa dùng số liệu tiết kiệm thời gian hay người dùng để khẳng định hiệu quả khi chưa có đo lường.

#### Slide 3 — Kiến trúc và WBS của nhóm (0:55–1:40)

Nhóm thống nhất kiến trúc Next.js, React và TypeScript, tách xử lý nghiệp vụ và truy cập dữ liệu qua Prisma với PostgreSQL. Render và Supabase phục vụ triển khai và lưu trữ; các phần mở rộng có Three.js và LiveKit theo cấu hình. WBS ban đầu gồm 11 nhánh và 36 gói công việc, làm cơ sở phân công. Những mở rộng sau đó được theo dõi qua issue và pull request; WBS baseline cần được đối chiếu lại với phạm vi bàn giao cuối.

#### Slide 4 — Cách nhóm tổ chức và phối hợp (1:40–2:15)

Nhóm sử dụng cách tiếp cận Hybrid: giữ các mốc hồ sơ của học phần và chia nhỏ việc phát triển qua GitHub. Các thành viên phối hợp ở giao diện, nghiệp vụ, dữ liệu và kiểm thử, sau đó tích hợp qua pull request. Vì vậy, kết quả được trình bày theo luồng sản phẩm chung, không quy một module cho riêng một người hoặc dùng số commit cá nhân làm thước đo hoàn thành.

#### Slide 5 — Chỉ số thực thi của toàn repository (2:15–2:55)

Đây là số liệu của toàn bộ repository và tất cả thành viên, không lọc theo tài khoản cá nhân. Tại snapshot ngày 30 tháng 11, có 80 trên 121 issue đóng và 19 pull request được merge trong cửa sổ bảy ngày đã ghi nhận. Các chỉ số thể hiện hoạt động phối hợp, không tương đương phần trăm hoàn thành. Với Velocity và Burndown, nhóm cần đối chiếu lịch sử story point theo sprint; không dùng số PR để thay thế hoặc tự tạo biểu đồ khi thiếu dữ liệu.

#### Slide 6 — Thách thức tích hợp và kiểm soát phạm vi (2:55–3:35)

Thách thức nổi bật là tích hợp các phần phát triển đồng thời trên dữ liệu và nghiệp vụ dùng chung. Ví dụ, nhóm đã xử lý xung đột liên quan Notification và kết nối phản hồi report với thông báo. Khi mở rộng sang lớp học và đua code, nhóm theo dõi thay đổi qua issue và PR. Bài học quản trị ở đây là mỗi thay đổi cần được đối chiếu cả mã nguồn, migration, kiểm thử và hồ sơ phạm vi, thay vì chỉ xác nhận từng màn hình riêng lẻ.

#### Slide 7 — Kết quả sản phẩm và kiểm thử chung (3:35–4:25)

Kết quả chung là một hệ thống đã nối các luồng của người học và giảng viên. Học viên truy cập lộ trình, học nội dung, làm bài và theo dõi tiến độ; giảng viên soạn tài liệu, chấm tự luận và quản lý lớp. Thi đấu có đồng hồ server, xếp hạng cùng các chế độ mở rộng. Suite kiểm thử của toàn dự án chạy trên bản main đối chiếu có 1.125 test đạt và ba ca skip do thiếu bộ đề riêng. Đây là kết quả chạy bộ test chung trên local, không phải số test của một thành viên hay kết quả UAT; adapter chấm code và video còn phụ thuộc cấu hình môi trường.

#### Slide 8 — UAT và bằng chứng nghiệm thu (4:25–5:00)

Về nghiệm thu, nhóm đã chuẩn bị 12 kịch bản UAT và mẫu sign-off. Các luồng quan trọng cần stakeholder xác nhận gồm học, mở khóa, làm bài, thi tính giờ và thao tác giảng viên. Trong bộ hồ sơ đang được đối chiếu, phần kết quả và chữ ký còn trống, nên nhóm chưa trình bày đây là nghiệm thu đã đạt. Kết quả kiểm thử kỹ thuật vừa nêu được ghi nhận riêng; phần UAT cần bổ sung xác nhận thực tế của stakeholder.

#### Slide 9 — Ba bài học phối hợp của nhóm (5:00–5:35)

Nhóm rút ra ba bài học. Thứ nhất, cần thống nhất hợp đồng dữ liệu và quyền truy cập để các phần phát triển đồng thời ghép được với nhau. Thứ hai, kiểm thử phải đi theo luồng hoàn chỉnh, vì một màn hình chạy được chưa bảo đảm trải nghiệm từ đầu đến cuối. Thứ ba, hồ sơ và dữ liệu demo cần cập nhật cùng sản phẩm, để trạng thái issue, phạm vi báo cáo và kết quả trình diễn không lệch nhau.

#### Slide 10 — Live Demo · Luồng giá trị chung của sản phẩm (5:35–6:00)

Tiếp theo, nhóm xin demo luồng chung của sản phẩm trong năm phút: học viên vào lộ trình, làm quiz, xem tiến độ rồi vào cuộc thi có tính giờ. Nếu còn thời gian, nhóm mở màn giảng viên để thấy hai vai trò cùng làm việc trên một hệ thống. Nhóm sử dụng dữ liệu đã chuẩn bị và phương án dự phòng đã diễn tập, sau đó dành năm phút cho Hội đồng phản biện.

Người trình bày dùng “nhóm chúng em” hoặc “nhóm”, kể cả khi một thành viên đại diện nói. Nhóm tự chốt người nói theo buổi diễn tập; không gán công lao cho từng người khi chưa đối chiếu đóng góp. Thời lượng là mục tiêu, cần đọc thử có bấm giờ.

### Chuẩn bị bản chạy và dữ liệu

1. Chốt bản main và kiểm tra URL `https://code-carf.onrender.com`; chuẩn bị sẵn localhost làm dự phòng. File `evidence.json` ghi commit được đối chiếu, không khẳng định production tự trùng commit này nếu chưa kiểm tra.
2. Local: Node 22, npm; bật Docker/PostgreSQL, `npm ci`, `npm run db:deploy`, `npx prisma generate`, rồi `npm run dev` hoặc build/start. Không thay `.env` bằng file mẫu và không đưa mật khẩu/token lên slide.
3. Chọn một Path đã publish, có Room lý thuyết/tài liệu và một quiz ngắn. Dùng học viên demo chưa hoàn thành Room đó; Room sau còn khóa để quan sát mở khóa. Kiểm tra dữ liệu trước buổi diễn tập.
4. Nếu local chưa có nội dung, các script `db:seed:cpp`, `db:seed:python`, `db:seed:dsa`, `db:seed:library` đã có trong repo. Chỉ chạy seed trước buổi diễn tập sau khi kiểm tra tác động; không reset hoặc sửa tiến độ giữa lượt demo.
5. Chuẩn bị một cuộc thi thật đang trong giờ mở, tài khoản đã đăng ký hoặc còn trong hạn đăng ký; chuẩn bị một màn lớp/race có dữ liệu nếu muốn giới thiệu phần mở rộng. Không dùng cuộc thi đã hết giờ rồi quy thành lỗi tính năng.
6. Máy Windows hiện đang dùng `GRADER_ADAPTER=mock`: dùng quiz để chứng minh chấm đáp án và tiến độ thật. Bài CODE vẫn demo editor/nộp nhưng phải nêu adapter; Judge0 cần dịch vụ đã cấu hình. Adapter `local` mới có trong code nhưng dành cho phát triển macOS, không chuyển sang nó trên Windows/production.
7. Video lớp học cần LiveKit; nếu chưa cấu hình, demo quản lý lớp/đua mà không hứa có video. Chuẩn bị hai browser profile nếu mở học viên và giáo viên song song.

### Phút 6–11: Live Demo 5 phút

| Khoảng trong demo | Thao tác                                                       | Kết quả cần quan sát                                                                                    |
| ----------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 0:00–0:40         | Mở `/lo-trinh`, chọn Path và đăng nhập học viên                | Trang công khai dẫn vào luồng học thật                                                                  |
| 0:40–1:20         | Mở Room, xem lý thuyết/tài liệu, chỉ Room sau đang khóa        | Nội dung thực tế và quyền truy cập theo tiến độ                                                         |
| 1:20–2:20         | Mở quiz đã chuẩn bị, chọn đáp án và nộp                        | Có điểm/kết quả chấm server, không phụ thuộc mock/Judge0                                                |
| 2:20–2:50         | Quay về Room/Path, đối chiếu tiến độ và Room kế tiếp           | Mở khóa khi đã đáp ứng toàn bộ điều kiện; quiz không phải bài duy nhất thì không nói tự hoàn thành Room |
| 2:50–4:20         | Mở `/contests`, vào một cuộc thi thật đang mở và bắt đầu lượt  | Đồng hồ theo server, giao diện bài thi; tải lại không cấp thêm thời gian                                |
| 4:20–5:00         | Mở màn giảng viên: Path/tài liệu hoặc chấm tự luận đã chuẩn bị | Phần mở rộng đã merge; kết thúc demo đúng phút 11                                                       |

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
