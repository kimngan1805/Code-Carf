import type { RaceQuestion } from "./rules";

/** Chỉ dùng ở máy chủ: có kèm đáp án. */
export type RaceSet = { id: string; title: string; questions: RaceQuestion[] };

const key = (
  prompt: string,
  code: string,
  keys: string[],
  explanation: string,
): RaceQuestion => ({ kind: "key", prompt, code, keys, explanation });
const choose = (
  prompt: string,
  code: string,
  options: string[],
  answer: number,
  explanation: string,
): RaceQuestion => ({
  kind: "choose",
  prompt,
  code,
  options,
  answer,
  explanation,
});

export const RACE_SETS: RaceSet[] = [
  {
    id: "cpp",
    title: "C++ · Ra khơi",
    questions: [
      key(
        "Thuyền có 5 khoang, đánh số từ 0. Điền dấu để in đúng số của 5 khoang.",
        'for (int i = 0; i ____ 5; i++)\n  cout << i << " ";',
        ["<"],
        "Khoang cuối là số 4, nên lặp khi i < 5.",
      ),
      choose(
        "Chia 7 thùng nước cho 2 thuyền. Màn hình hiện gì?",
        "int thung = 7;\ncout << thung / 2;",
        ["3.5", "3", "4", "Lỗi biên dịch"],
        1,
        "Hai số nguyên chia nhau thì bỏ phần lẻ: 7 / 2 = 3.",
      ),
      key(
        "Bàn ăn chia đều cho 4 người. Điền phép toán lấy số bánh còn dư.",
        "int banh = 18;\nint du = banh ____ 4;",
        ["%"],
        "% lấy phần dư: 18 % 4 = 2.",
      ),
      choose(
        "Đài khí tượng báo bão khi gió từ cấp 8. Dòng nào làm báo sai?",
        '1  int gio;\n2  cin >> gio;\n3  if (gio = 8)\n4    cout << "BAO";',
        ["Dòng 1", "Dòng 2", "Dòng 3", "Dòng 4"],
        2,
        "= là gán, nên điều kiện luôn đúng. Phải là gio >= 8.",
      ),
      key(
        "Hải đăng nháy 3 lần rồi nghỉ. Chương trình in ra chuỗi gì?",
        'string s = "";\nfor (int i = 1; i <= 3; i++)\n  s += to_string(i);\ncout << s;',
        ["123"],
        "Mỗi vòng nối thêm một chữ số: 1, 12, 123.",
      ),
      choose(
        "Ba trạm đo mực nước lưu trong mảng. Dòng nào đọc ra ngoài mảng?",
        "1  int nuoc[3] = {12, 15, 9};\n2  cout << nuoc[0];\n3  cout << nuoc[3];\n4  cout << nuoc[2];",
        ["Dòng 1", "Dòng 2", "Dòng 3", "Dòng 4"],
        2,
        "Mảng 3 phần tử có chỉ số 0, 1, 2. nuoc[3] nằm ngoài mảng.",
      ),
      key(
        "Tìm con cá nặng nhất trong mẻ lưới. Điền dấu so sánh.",
        "int lon = ca[0];\nfor (int x : ca)\n  if (x ____ lon) lon = x;",
        [">", ">="],
        "Gặp con nặng hơn con đang giữ thì đổi sang con đó.",
      ),
      key(
        "Kho nhận thêm hàng hai lần. Chương trình in ra số mấy?",
        "int kho = 10;\nkho += 5;\nkho *= 2;\ncout << kho;",
        ["30"],
        "10 + 5 = 15, rồi 15 * 2 = 30.",
      ),
      choose(
        "Hàm nạp nhiên liệu chạy xong, bình còn bao nhiêu lít?",
        "void nap(int b) { b = b + 20; }\n\nint binh = 30;\nnap(binh);\ncout << binh;",
        ["50", "20", "30", "0"],
        2,
        "Tham số truyền theo giá trị nên hàm chỉ sửa bản sao. Muốn sửa thật thì dùng int &b.",
      ),
      key(
        "Sắp danh sách thuyền theo tên. Điền tên hàm của thư viện chuẩn.",
        "#include <algorithm>\n____(ten.begin(), ten.end());",
        ["sort", "std::sort"],
        "sort sắp xếp tăng dần mọi phần tử từ begin đến end.",
      ),
    ],
  },
  {
    id: "python",
    title: "Python · Gió mùa",
    questions: [
      key(
        "In số của 5 khoang thuyền, từ 0 đến 4. Điền tên hàm.",
        "for i in ____(5):\n    print(i)",
        ["range"],
        "range(5) cho các số 0, 1, 2, 3, 4.",
      ),
      choose(
        "Chia 7 thùng nước cho 2 thuyền. Màn hình hiện gì?",
        "print(7 / 2)",
        ["3", "3.5", "4", "Lỗi"],
        1,
        "Trong Python, / luôn cho số thực. Muốn lấy phần nguyên thì dùng //.",
      ),
      key(
        "Thêm một con tàu vừa cập bến vào danh sách. Điền tên phương thức.",
        'ben = ["Hải Âu", "Sao Biển"]\nben.____("Cá Voi")',
        ["append"],
        "append thêm một phần tử vào cuối danh sách.",
      ),
      choose(
        "Máy bán vé đọc tuổi khách. Dòng nào làm chương trình dừng vì lỗi?",
        '1  tuoi = input("Tuổi: ")\n2  gia = 50000\n3  if tuoi < 6:\n4      gia = 0',
        ["Dòng 1", "Dòng 2", "Dòng 3", "Dòng 4"],
        2,
        "input trả về chuỗi, không so sánh được với số. Cần int(input(...)).",
      ),
      key(
        "Lấy ba chữ cái đầu của mã tàu. Chương trình in ra gì?",
        'ma = "HAIAU-07"\nprint(ma[:3])',
        ["HAI"],
        "ma[:3] lấy các vị trí 0, 1, 2.",
      ),
      choose(
        "Bảng giá cá ở chợ là từ điển. Màn hình hiện gì?",
        'gia = {"thu": 120, "ngu": 90}\ngia["thu"] = 150\nprint(gia["thu"])',
        ["120", "90", "150", "Lỗi"],
        2,
        "Gán lại theo khóa thì giá trị cũ bị thay bằng 150.",
      ),
      key(
        "Đếm số tàu trong bến. Điền tên hàm.",
        'ben = ["Hải Âu", "Sao Biển", "Cá Voi"]\nprint(____(ben))',
        ["len"],
        "len trả về số phần tử, ở đây là 3.",
      ),
      key(
        "Cộng tiền ba lượt khách. Chương trình in ra số mấy?",
        "tong = 0\nfor x in [10, 20, 30]:\n    tong += x\nprint(tong)",
        ["60"],
        "0 + 10 + 20 + 30 = 60.",
      ),
      choose(
        "Muốn báo bão khi gió từ cấp 8. Dòng nào viết sai?",
        '1  gio = 9\n2  if gio => 8:\n3      print("BÃO")',
        ["Dòng 1", "Dòng 2", "Dòng 3", "Không dòng nào"],
        1,
        "Dấu lớn hơn hoặc bằng viết là >=, không phải =>.",
      ),
      key(
        "Hàm tính tiền vé phải gửi kết quả về. Điền từ khóa.",
        "def tien_ve(so_nguoi):\n    ____ so_nguoi * 50000",
        ["return"],
        "return gửi giá trị về nơi gọi hàm.",
      ),
    ],
  },
  {
    id: "thuat-toan",
    title: "Thuật toán · Vượt sóng",
    questions: [
      choose(
        "Sổ có 1000 tên khách đã xếp theo ABC. Cách tìm nào mở sổ ít lần nhất?",
        "Tìm một tên trong danh sách đã sắp xếp",
        ["Xem lần lượt", "Tìm nhị phân", "Xem ngược", "Mở ngẫu nhiên"],
        1,
        "Mỗi lần mở bỏ được nửa danh sách, nhiều nhất 10 lần là xong.",
      ),
      key(
        "Tìm nhị phân trên 1024 tên. Mỗi lần bỏ một nửa, sau mấy lần chia còn đúng 1 tên?",
        "1024 -> 512 -> 256 -> ... -> 1",
        ["10"],
        "2 mũ 10 bằng 1024, nên chia đôi 10 lần.",
      ),
      choose(
        "Xe buýt: ai lên sau phải đứng ngoài và xuống trước. Đây là kiểu dữ liệu nào?",
        "vào: A, B, C\nra:  C, B, A",
        ["Hàng đợi (queue)", "Ngăn xếp (stack)", "Tập hợp", "Đồ thị"],
        1,
        "Vào sau ra trước là ngăn xếp.",
      ),
      key(
        "Ba người xếp hàng mua vé, ai đến trước được phục vụ trước. Ai ra thứ hai?",
        "queue q;\nq.push(AN); q.push(BINH); q.push(CHI);",
        ["BINH"],
        "Hàng đợi vào trước ra trước: AN, BINH, CHI.",
      ),
      choose(
        "Mỗi cặp trong lớp bắt tay nhau. Số lần bắt tay tăng theo cỡ nào?",
        "for i in 0..n-1\n  for j in i+1..n-1\n    bat_tay(i, j)",
        ["O(log n)", "O(n)", "O(n²)", "O(1)"],
        2,
        "Tổng là n(n - 1) / 2 lần, tăng theo n².",
      ),
      key(
        "Hàm gọi lại chính nó để đếm ngược. dem(4) trả về số mấy?",
        "dem(n):\n  nếu n == 0: trả về 0\n  trả về n + dem(n - 1)",
        ["10"],
        "4 + 3 + 2 + 1 + 0 = 10.",
      ),
      choose(
        "Đệ quy chạy mãi không dừng vì thiếu gì?",
        "leo(n):\n  trả về 1 + leo(n - 1)",
        ["Điều kiện dừng", "Biến toàn cục", "Vòng lặp", "Mảng"],
        0,
        "Phải có điều kiện dừng, ví dụ n == 0 thì trả về 0.",
      ),
      key(
        "Đổi chỗ hai thùng hàng a và b. Điền biến ở dòng cuối.",
        "tam = a\na = b\nb = ____",
        ["tam"],
        "Giá trị cũ của a đang nằm trong tam.",
      ),
      choose(
        "Tàu đi qua nhiều đảo, mọi chặng dài như nhau. Muốn ít chặng nhất thì duyệt kiểu nào?",
        "Đồ thị không trọng số: đảo là đỉnh, chặng là cạnh",
        [
          "Theo chiều rộng (BFS)",
          "Theo chiều sâu (DFS)",
          "Sắp xếp",
          "Nhị phân",
        ],
        0,
        "BFS đi hết các đảo cách 1 chặng rồi mới tới 2 chặng, nên gặp đích bằng ít chặng nhất.",
      ),
      key(
        "Sắp xếp nổi bọt, sau lượt đầu số nào nằm cuối dãy?",
        "dãy: 4 9 2 7\nlượt 1: so từng cặp kề nhau, lớn hơn thì đẩy ra sau",
        ["9"],
        "Sau một lượt, số lớn nhất nổi về cuối dãy.",
      ),
    ],
  },
];
