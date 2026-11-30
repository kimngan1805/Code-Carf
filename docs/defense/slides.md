# Code Carf — báo cáo bảo vệ theo code hiện tại

Bằng chứng ngày 2026-11-30; commit 4859b5c7a7b4a1d93bab2bfcaa53eb6d9ea1bdd6.

Nội dung sản phẩm được đối chiếu với main và PR đã merge. Các xác nhận hành chính/nghiệm thu được theo dõi riêng trong validation-checklist.md.

---

## 1. Code Carf · Kết quả thực hiện của Nhóm 02 (0:20)

- Nguyễn Ánh Kim Ngân — Project Lead · Trần Đình Quang — Technical Lead.
- Nguyễn Nhã Quỳnh Nhi — Backend · Hồ Ngọc Sơn — Frontend · Phan Thanh Phúc — QA/Test.
- Pathway 1 theo hồ sơ nhóm · GVHD: TS. Nguyễn Thanh Tuấn.

**Ghi chú người nói:** Kính thưa thầy và Hội đồng, nhóm 02 xin trình bày kết quả dự án Code Carf theo Pathway 1. Năm thành viên phối hợp ở các vai trò quản lý, kỹ thuật, backend, frontend và kiểm thử. Báo cáo tập trung vào sản phẩm tích hợp và cách cả nhóm tổ chức thực hiện.

- Bằng chứng: supplied-evidence.md
- Bằng chứng: evidence.json

---

## 2. Vấn đề thực tế và Business Case (0:35)

- Việc học lập trình thường tách rời nội dung, bài tập, thi đấu và theo dõi tiến độ.
- Nhóm xây dựng nền tảng kết nối học viên, giảng viên và quản trị viên.
- Giá trị hướng tới: liền mạch từ học và luyện tập đến thi đấu, phản hồi và thành tích.

**Ghi chú người nói:** Bài toán nhóm lựa chọn là sự phân tán trong quá trình học lập trình: người học chuyển giữa nhiều công cụ, còn giảng viên phải đối chiếu nội dung và kết quả. Code Carf kết nối các bước này trong cùng hệ thống. Nhóm hướng tới một luồng sử dụng thống nhất; nhóm chưa dùng số liệu tiết kiệm thời gian hay người dùng để khẳng định hiệu quả khi chưa có đo lường.

- Bằng chứng: current-state.md
- Bằng chứng: supplied-evidence.md

---

## 3. Kiến trúc và WBS của nhóm (0:45)

- Next.js 16 / React 19 / TypeScript → service → repository → Prisma/PostgreSQL.
- Render và Supabase cho triển khai/lưu trữ; Three.js cho cảnh đua 3D; LiveKit hỗ trợ video theo cấu hình.
- Hồ sơ WBS đã phân rã 11 nhánh / 36 gói; các phần mở rộng mới được truy vết bằng issue và PR.

**Ghi chú người nói:** Nhóm thống nhất kiến trúc Next.js, React và TypeScript, tách xử lý nghiệp vụ và truy cập dữ liệu qua Prisma với PostgreSQL. Render và Supabase phục vụ triển khai và lưu trữ; các phần mở rộng có Three.js và LiveKit theo cấu hình. WBS ban đầu gồm 11 nhánh và 36 gói công việc, làm cơ sở phân công. Những mở rộng sau đó được theo dõi qua issue và pull request; WBS baseline cần được đối chiếu lại với phạm vi bàn giao cuối.

- Bằng chứng: ../../package.json
- Bằng chứng: ../../prisma/schema.prisma
- Bằng chứng: current-state.md

---

## 4. Cách nhóm tổ chức và phối hợp (0:35)

- Kết hợp các mốc hồ sơ của học phần với chu kỳ phát triển và phản hồi theo hướng Hybrid.
- Phân công qua Issues/Projects; tích hợp thay đổi qua Pull Requests và CI.
- Phối hợp giao diện, nghiệp vụ, dữ liệu và kiểm thử để bàn giao luồng hoàn chỉnh.

**Ghi chú người nói:** Nhóm sử dụng cách tiếp cận Hybrid: giữ các mốc hồ sơ của học phần và chia nhỏ việc phát triển qua GitHub. Các thành viên phối hợp ở giao diện, nghiệp vụ, dữ liệu và kiểm thử, sau đó tích hợp qua pull request. Vì vậy, kết quả được trình bày theo luồng sản phẩm chung, không quy một module cho riêng một người hoặc dùng số commit cá nhân làm thước đo hoàn thành.

- Bằng chứng: evidence.json
- Bằng chứng: current-state.md
- Bằng chứng: https://github.com/users/kimngan1805/projects/2

---

## 5. Chỉ số thực thi của toàn repository (0:40)

- Toàn repository tại 2026-11-30: 80/121 issue đã đóng, gồm cả Epic và hồ sơ.
- PR Throughput toàn repository: 19 PR đã merge trong cửa sổ 7 ngày của snapshot, gồm mọi nhánh đích.
- Velocity và Burndown cần lịch sử SP theo sprint; baseline 260 SP là kế hoạch, không phải kết quả thực thi.

**Ghi chú người nói:** Đây là số liệu của toàn bộ repository và tất cả thành viên, không lọc theo tài khoản cá nhân. Tại snapshot ngày 30 tháng 11, có 80 trên 121 issue đóng và 19 pull request được merge trong cửa sổ bảy ngày đã ghi nhận. Các chỉ số thể hiện hoạt động phối hợp, không tương đương phần trăm hoàn thành. Với Velocity và Burndown, nhóm cần đối chiếu lịch sử story point theo sprint; không dùng số PR để thay thế hoặc tự tạo biểu đồ khi thiếu dữ liệu.

- Bằng chứng: evidence.json
- Bằng chứng: current-state.md
- Bằng chứng: https://github.com/users/kimngan1805/projects/2

---

## 6. Thách thức tích hợp và kiểm soát phạm vi (0:40)

- Các luồng học, thi, report, thông báo và thành tích cùng thay đổi trên hệ thống dùng chung.
- Nhóm đã xử lý xung đột Notification và tích hợp phản hồi report trên main.
- Mở rộng lớp học/đua code được truy vết bằng issue và PR; hồ sơ thay đổi cần khớp phạm vi cuối.

**Ghi chú người nói:** Thách thức nổi bật là tích hợp các phần phát triển đồng thời trên dữ liệu và nghiệp vụ dùng chung. Ví dụ, nhóm đã xử lý xung đột liên quan Notification và kết nối phản hồi report với thông báo. Khi mở rộng sang lớp học và đua code, nhóm theo dõi thay đổi qua issue và PR. Bài học quản trị ở đây là mỗi thay đổi cần được đối chiếu cả mã nguồn, migration, kiểm thử và hồ sơ phạm vi, thay vì chỉ xác nhận từng màn hình riêng lẻ.

- Bằng chứng: current-state.md
- Bằng chứng: evidence.json
- Bằng chứng: https://github.com/kimngan1805/Code-Carf/commit/51f5ae4

---

## 7. Kết quả sản phẩm và kiểm thử chung (0:50)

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

## 8. UAT và bằng chứng nghiệm thu (0:35)

- Hồ sơ nhóm đã có 12 kịch bản UAT và mẫu sign-off.
- Luồng cần nghiệm thu: học, mở khóa Room, làm bài, thi tính giờ và thao tác giảng viên.
- Bản hồ sơ được cung cấp còn trống kết quả/chữ ký; chưa có căn cứ kết luận stakeholder đã chấp nhận.

**Ghi chú người nói:** Về nghiệm thu, nhóm đã chuẩn bị 12 kịch bản UAT và mẫu sign-off. Các luồng quan trọng cần stakeholder xác nhận gồm học, mở khóa, làm bài, thi tính giờ và thao tác giảng viên. Trong bộ hồ sơ đang được đối chiếu, phần kết quả và chữ ký còn trống, nên nhóm chưa trình bày đây là nghiệm thu đã đạt. Kết quả kiểm thử kỹ thuật vừa nêu được ghi nhận riêng; phần UAT cần bổ sung xác nhận thực tế của stakeholder.

- Bằng chứng: rubric.md
- Bằng chứng: validation-checklist.md
- Bằng chứng: course-requirements.md

---

## 9. Ba bài học phối hợp của nhóm (0:35)

- Thống nhất hợp đồng dữ liệu và quyền truy cập trước khi ghép các module.
- Kiểm tra luồng hoàn chỉnh sau tích hợp, thay vì chỉ kiểm tra từng màn hình.
- Cập nhật phạm vi, hồ sơ và dữ liệu demo cùng với thay đổi của sản phẩm.

**Ghi chú người nói:** Nhóm rút ra ba bài học. Thứ nhất, cần thống nhất hợp đồng dữ liệu và quyền truy cập để các phần phát triển đồng thời ghép được với nhau. Thứ hai, kiểm thử phải đi theo luồng hoàn chỉnh, vì một màn hình chạy được chưa bảo đảm trải nghiệm từ đầu đến cuối. Thứ ba, hồ sơ và dữ liệu demo cần cập nhật cùng sản phẩm, để trạng thái issue, phạm vi báo cáo và kết quả trình diễn không lệch nhau.

- Bằng chứng: current-state.md
- Bằng chứng: supplied-evidence.md

---

## 10. Live Demo · Luồng giá trị chung của sản phẩm (0:25)

- Demo 5 phút: học/làm quiz → tiến độ → cuộc thi tính giờ; mở nhanh màn giảng viên đã chuẩn bị.
- URL: https://code-carf.onrender.com; chuẩn bị local chạy được và video backup thực tế.
- 6 phút trình bày + 5 phút demo + 5 phút Hội đồng phản biện.

**Ghi chú người nói:** Tiếp theo, nhóm xin demo luồng chung của sản phẩm trong năm phút: học viên vào lộ trình, làm quiz, xem tiến độ rồi vào cuộc thi có tính giờ. Nếu còn thời gian, nhóm mở màn giảng viên để thấy hai vai trò cùng làm việc trên một hệ thống. Nhóm sử dụng dữ liệu đã chuẩn bị và phương án dự phòng đã diễn tập, sau đó dành năm phút cho Hội đồng phản biện.

- Bằng chứng: demo.md
- Bằng chứng: current-state.md
