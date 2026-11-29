# Hồ sơ bảo vệ Code Carf — cập nhật 30/11/2026

Hai file tổng hợp dành cho nhóm:

- **`Issue-128-Defense-Package.docx`** — bản Word.
- **`Issue-128-Defense-Package.md`** — bản Markdown.

Cả hai gồm nội dung 10 slide, Rubric theo trọng số chính thức, kịch bản demo/Q&A, đối chiếu tính năng hiện tại và phụ lục hồ sơ. Code được đối chiếu với `main` tại commit trong `evidence.json`, không còn dùng snapshot 19/11 như số liệu hiện hành.

## Slide và nguồn nội dung

- `slides.html` / `slides.pdf`: bộ 10 slide để trình chiếu/in; tổng thời gian nói 6 phút. Khi nhóm nộp, tên PDF theo hướng dẫn là `08_Presentation_Slide_Deck.pdf`.
- `slides-content.json`: nội dung, thời lượng và ghi chú; `slides.md` là bản được tạo từ nguồn này.
- `current-state.md`: bảng tính năng đã merge, phân biệt task code với Epic/tài liệu còn mở.
- `evidence.json`: snapshot mới, PR/issue, cấu hình kiểm tra, số liệu local/CI; snapshot cũ giữ tại `previousSnapshot`.
- `rubric.md`: bốn trọng số 30/20/30/20 và căn cứ hiện tại. Đã gỡ điểm 5.6 sơ bộ do người soạn đặt trước đây; điểm nhóm cần nhóm chốt.
- `demo.md`: đúng 6 phút slide + 5 phút demo + 5 phút Q&A, ưu tiên quiz và cuộc thi thật để khớp bản chạy hiện tại.
- `validation-checklist.md`: chữ ký/CR/UAT/diễn tập và policy cần đối chiếu riêng. Đây không phải danh sách module chưa viết.
- `course-requirements.md`, `supplied-evidence.md`: đối chiếu hướng dẫn học phần và hồ sơ gốc. Bản gốc ngoài repo được giữ nguyên.

## Tạo lại output

```powershell
node docs/defense/build-slides.mjs
python docs/defense/export-package.py
```

Không cần package ngoài cho hai script. Sau khi sửa nội dung, mở HTML và xuất lại PDF; PDF không tự đổi chỉ bằng việc chạy script xuất Word. Script slide kiểm tra 10 trang / 360 giây cùng demo và Q&A 300 giây mỗi phần. Script Word tạo bảng chỉnh sửa được.

Nội dung slide tập trung kết quả sản phẩm đã triển khai. Các xác nhận stakeholder/chữ ký không được tự tạo để làm bộ hồ sơ trông hoàn tất; chỉ giữ ở mục riêng và cập nhật khi nhóm cung cấp xác nhận thật.
