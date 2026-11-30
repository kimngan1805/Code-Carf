# Tự đánh giá theo Rubric — cập nhật code 30/11/2026

Nguồn tiêu chí: mục 7 `Project-Guidelines.md`. Nguồn trạng thái sản phẩm: `current-state.md`, `evidence.json`, code/PR đã merge trên main. Đồ án chiếm 50% điểm học phần; bốn trọng số dưới đây chỉ áp trên điểm đồ án.

## Bằng chứng theo bốn thành phần

| Thành phần chính thức          | Trọng số | Điểm tối đa | Tự rà soát theo bằng chứng hiện tại                                                                                                      | Phần nhóm hoàn thiện khi nộp                                                       | Điểm nhóm chốt  |
| ------------------------------ | -------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | --------------- |
| Kế hoạch đầy đủ và khả thi     | 30%      | 3.0         | Có Charter, WBS 11/36, risk register và baseline theo hồ sơ đã cung cấp; backlog mở rộng được truy vết bằng issue/PR                     | Đồng bộ baseline với phạm vi đã bổ sung; hoàn thiện chỉ tiêu/chữ ký có thật        | Nhóm điền / 3.0 |
| Phương pháp luận phù hợp       | 20%      | 2.0         | Báo cáo đã giải thích Hybrid; có GitHub Board và nội dung Retro/4Ls                                                                      | Liên kết biên bản họp thật, lý do điều chỉnh kế hoạch và phân công thuyết trình    | Nhóm điền / 2.0 |
| Bằng chứng thực thi thực tế    | 30%      | 3.0         | Luồng học, quiz, tự luận, thông báo, huy hiệu, thi theo chặng, lớp học và race đã merge; số liệu PR/test/CI cập nhật trong evidence.json | Đính kèm nguồn board/Burndown, peer approval, hồ sơ CR và kết quả test đúng commit | Nhóm điền / 3.0 |
| Thuyết trình, Live Demo và Q&A | 20%      | 2.0         | Có 10 slide/6 phút, demo/5 phút, Q&A/5 phút, bản Word/Markdown/PDF và phương án local                                                    | Nhóm diễn tập, xác nhận dữ liệu và môi trường demo, thống nhất điểm sau rà soát    | Nhóm điền / 2.0 |

**Đã bỏ điểm đề xuất 5.6/10 của bản cũ.** Đây là ước lượng sơ bộ của người soạn khi dữ liệu còn cũ, chưa được nhóm xác nhận; không phải điểm của nhóm hoặc Hội đồng. Không tự nâng điểm theo số feature/test mới. Bảng hiện tại đánh giá bằng chứng và dành cột điểm để nhóm chốt theo Rubric.

Nếu điền theo điểm tối đa 3–2–3–2, tổng là tổng bốn hàng, không áp trọng số lần nữa. Nếu nhóm chấm từng thành phần trên thang 10 thì tính `0.30 × kế hoạch + 0.20 × phương pháp + 0.30 × thực thi + 0.20 × trình bày`.

## Cổng chân thực và hồ sơ nghiệm thu

Yêu cầu chính thức là Pass/Fail cho lịch sử dự án thật, sản phẩm HTTPS/APK, stakeholder/UAT và biến cố quản lý. Nếu được đánh giá không đạt thì điểm đồ án tối đa 5.0/10. Bộ này không tự kết luận thay Hội đồng.

URL sản phẩm đã có trong hồ sơ; code đã triển khai và kết quả kiểm tra kỹ thuật được ghi theo commit. Các bản gốc về chữ ký, UAT và phê duyệt vẫn cần nhóm hoàn thiện theo `validation-checklist.md`. Các việc này được tách khỏi trạng thái code: #47/#48/#23 đã hoàn thành phần triển khai, không tiếp tục liệt kê là thiếu chức năng.
