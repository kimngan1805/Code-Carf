# Kịch bản bảo vệ kết quả chung của nhóm — 30/11/2026

Tổng thời lượng **16 phút = 6 phút slide + 5 phút Live Demo + 5 phút Q&A**. Nội dung lấy từ main trong `evidence.json`; phần ký/nghiệm thu theo checklist riêng. Không dùng các dòng “chưa có code” của snapshot 19/11 cho tính năng nay đã merge.

## Phút 0–6: lời thuyết trình của nhóm

Các chỉ số issue/PR lấy toàn repository, không lọc theo tác giả. Số test là kết quả chạy suite chung trên bản main đối chiếu. Không dùng số commit hoặc task cá nhân để đại diện kết quả nhóm. Snapshot giữ ngày 30/11/2026, không tự cập nhật theo thời điểm mở slide.

### Slide 1 — Code Carf · Kết quả thực hiện của Nhóm 02 (0:00–0:20)

Kính thưa thầy và Hội đồng, nhóm 02 xin trình bày kết quả dự án Code Carf theo Pathway 1. Năm thành viên phối hợp ở các vai trò quản lý, kỹ thuật, backend, frontend và kiểm thử. Báo cáo tập trung vào sản phẩm tích hợp và cách cả nhóm tổ chức thực hiện.

### Slide 2 — Vấn đề thực tế và Business Case (0:20–0:55)

Bài toán nhóm lựa chọn là sự phân tán trong quá trình học lập trình: người học chuyển giữa nhiều công cụ, còn giảng viên phải đối chiếu nội dung và kết quả. Code Carf kết nối các bước này trong cùng hệ thống. Nhóm hướng tới một luồng sử dụng thống nhất; nhóm chưa dùng số liệu tiết kiệm thời gian hay người dùng để khẳng định hiệu quả khi chưa có đo lường.

### Slide 3 — Kiến trúc và WBS của nhóm (0:55–1:40)

Nhóm thống nhất kiến trúc Next.js, React và TypeScript, tách xử lý nghiệp vụ và truy cập dữ liệu qua Prisma với PostgreSQL. Render và Supabase phục vụ triển khai và lưu trữ; các phần mở rộng có Three.js và LiveKit theo cấu hình. WBS ban đầu gồm 11 nhánh và 36 gói công việc, làm cơ sở phân công. Những mở rộng sau đó được theo dõi qua issue và pull request; WBS baseline cần được đối chiếu lại với phạm vi bàn giao cuối.

### Slide 4 — Cách nhóm tổ chức và phối hợp (1:40–2:15)

Nhóm sử dụng cách tiếp cận Hybrid: giữ các mốc hồ sơ của học phần và chia nhỏ việc phát triển qua GitHub. Các thành viên phối hợp ở giao diện, nghiệp vụ, dữ liệu và kiểm thử, sau đó tích hợp qua pull request. Vì vậy, kết quả được trình bày theo luồng sản phẩm chung, không quy một module cho riêng một người hoặc dùng số commit cá nhân làm thước đo hoàn thành.

### Slide 5 — Chỉ số thực thi của toàn repository (2:15–2:55)

Đây là số liệu của toàn bộ repository và tất cả thành viên, không lọc theo tài khoản cá nhân. Tại snapshot ngày 30 tháng 11, có 80 trên 121 issue đóng và 19 pull request được merge trong cửa sổ bảy ngày đã ghi nhận. Các chỉ số thể hiện hoạt động phối hợp, không tương đương phần trăm hoàn thành. Với Velocity và Burndown, nhóm cần đối chiếu lịch sử story point theo sprint; không dùng số PR để thay thế hoặc tự tạo biểu đồ khi thiếu dữ liệu.

### Slide 6 — Thách thức tích hợp và kiểm soát phạm vi (2:55–3:35)

Thách thức nổi bật là tích hợp các phần phát triển đồng thời trên dữ liệu và nghiệp vụ dùng chung. Ví dụ, nhóm đã xử lý xung đột liên quan Notification và kết nối phản hồi report với thông báo. Khi mở rộng sang lớp học và đua code, nhóm theo dõi thay đổi qua issue và PR. Bài học quản trị ở đây là mỗi thay đổi cần được đối chiếu cả mã nguồn, migration, kiểm thử và hồ sơ phạm vi, thay vì chỉ xác nhận từng màn hình riêng lẻ.

### Slide 7 — Kết quả sản phẩm và kiểm thử chung (3:35–4:25)

Kết quả chung là một hệ thống đã nối các luồng của người học và giảng viên. Học viên truy cập lộ trình, học nội dung, làm bài và theo dõi tiến độ; giảng viên soạn tài liệu, chấm tự luận và quản lý lớp. Thi đấu có đồng hồ server, xếp hạng cùng các chế độ mở rộng. Suite kiểm thử của toàn dự án chạy trên bản main đối chiếu có 1.125 test đạt và ba ca skip do thiếu bộ đề riêng. Đây là kết quả chạy bộ test chung trên local, không phải số test của một thành viên hay kết quả UAT; adapter chấm code và video còn phụ thuộc cấu hình môi trường.

### Slide 8 — UAT và bằng chứng nghiệm thu (4:25–5:00)

Về nghiệm thu, nhóm đã chuẩn bị 12 kịch bản UAT và mẫu sign-off. Các luồng quan trọng cần stakeholder xác nhận gồm học, mở khóa, làm bài, thi tính giờ và thao tác giảng viên. Trong bộ hồ sơ đang được đối chiếu, phần kết quả và chữ ký còn trống, nên nhóm chưa trình bày đây là nghiệm thu đã đạt. Kết quả kiểm thử kỹ thuật vừa nêu được ghi nhận riêng; phần UAT cần bổ sung xác nhận thực tế của stakeholder.

### Slide 9 — Ba bài học phối hợp của nhóm (5:00–5:35)

Nhóm rút ra ba bài học. Thứ nhất, cần thống nhất hợp đồng dữ liệu và quyền truy cập để các phần phát triển đồng thời ghép được với nhau. Thứ hai, kiểm thử phải đi theo luồng hoàn chỉnh, vì một màn hình chạy được chưa bảo đảm trải nghiệm từ đầu đến cuối. Thứ ba, hồ sơ và dữ liệu demo cần cập nhật cùng sản phẩm, để trạng thái issue, phạm vi báo cáo và kết quả trình diễn không lệch nhau.

### Slide 10 — Live Demo · Luồng giá trị chung của sản phẩm (5:35–6:00)

Tiếp theo, nhóm xin demo luồng chung của sản phẩm trong năm phút: học viên vào lộ trình, làm quiz, xem tiến độ rồi vào cuộc thi có tính giờ. Nếu còn thời gian, nhóm mở màn giảng viên để thấy hai vai trò cùng làm việc trên một hệ thống. Nhóm sử dụng dữ liệu đã chuẩn bị và phương án dự phòng đã diễn tập, sau đó dành năm phút cho Hội đồng phản biện.

Người trình bày dùng “nhóm chúng em” hoặc “nhóm”, kể cả khi một thành viên đại diện nói. Nhóm tự chốt người nói theo buổi diễn tập; không gán công lao cho từng người khi chưa đối chiếu đóng góp. Thời lượng là mục tiêu, cần đọc thử có bấm giờ.

## Chuẩn bị bản chạy và dữ liệu

1. Chốt bản main và kiểm tra URL `https://code-carf.onrender.com`; chuẩn bị sẵn localhost làm dự phòng. File `evidence.json` ghi commit được đối chiếu, không khẳng định production tự trùng commit này nếu chưa kiểm tra.
2. Local: Node 22, npm; bật Docker/PostgreSQL, `npm ci`, `npm run db:deploy`, `npx prisma generate`, rồi `npm run dev` hoặc build/start. Không thay `.env` bằng file mẫu và không đưa mật khẩu/token lên slide.
3. Chọn một Path đã publish, có Room lý thuyết/tài liệu và một quiz ngắn. Dùng học viên demo chưa hoàn thành Room đó; Room sau còn khóa để quan sát mở khóa. Kiểm tra dữ liệu trước buổi diễn tập.
4. Nếu local chưa có nội dung, các script `db:seed:cpp`, `db:seed:python`, `db:seed:dsa`, `db:seed:library` đã có trong repo. Chỉ chạy seed trước buổi diễn tập sau khi kiểm tra tác động; không reset hoặc sửa tiến độ giữa lượt demo.
5. Chuẩn bị một cuộc thi thật đang trong giờ mở, tài khoản đã đăng ký hoặc còn trong hạn đăng ký; chuẩn bị một màn lớp/race có dữ liệu nếu muốn giới thiệu phần mở rộng. Không dùng cuộc thi đã hết giờ rồi quy thành lỗi tính năng.
6. Máy Windows hiện đang dùng `GRADER_ADAPTER=mock`: dùng quiz để chứng minh chấm đáp án và tiến độ thật. Bài CODE vẫn demo editor/nộp nhưng phải nêu adapter; Judge0 cần dịch vụ đã cấu hình. Adapter `local` mới có trong code nhưng dành cho phát triển macOS, không chuyển sang nó trên Windows/production.
7. Video lớp học cần LiveKit; nếu chưa cấu hình, demo quản lý lớp/đua mà không hứa có video. Chuẩn bị hai browser profile nếu mở học viên và giáo viên song song.

## Phút 6–11: Live Demo 5 phút

| Khoảng trong demo | Thao tác                                                       | Kết quả cần quan sát                                                                                    |
| ----------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 0:00–0:40         | Mở `/lo-trinh`, chọn Path và đăng nhập học viên                | Trang công khai dẫn vào luồng học thật                                                                  |
| 0:40–1:20         | Mở Room, xem lý thuyết/tài liệu, chỉ Room sau đang khóa        | Nội dung thực tế và quyền truy cập theo tiến độ                                                         |
| 1:20–2:20         | Mở quiz đã chuẩn bị, chọn đáp án và nộp                        | Có điểm/kết quả chấm server, không phụ thuộc mock/Judge0                                                |
| 2:20–2:50         | Quay về Room/Path, đối chiếu tiến độ và Room kế tiếp           | Mở khóa khi đã đáp ứng toàn bộ điều kiện; quiz không phải bài duy nhất thì không nói tự hoàn thành Room |
| 2:50–4:20         | Mở `/contests`, vào một cuộc thi thật đang mở và bắt đầu lượt  | Đồng hồ theo server, giao diện bài thi; tải lại không cấp thêm thời gian                                |
| 4:20–5:00         | Mở màn giảng viên: Path/tài liệu hoặc chấm tự luận đã chuẩn bị | Phần mở rộng đã merge; kết thúc demo đúng phút 11                                                       |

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
