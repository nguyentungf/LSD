export type CheatItem = {
  id: string;
  category: "Mốc giờ & Văn kiện" | "Cặp vai trò dễ nhầm" | "Bộ số & Đột phá";
  title: string;
  questionNum: number;
  trap: string;
  pairs: [string, string][];
};

export const CHEAT_CATEGORIES = [
  "Tất cả",
  "Mốc giờ & Văn kiện",
  "Cặp vai trò dễ nhầm",
  "Bộ số & Đột phá",
] as const;

export const CHEAT_ITEMS: CheatItem[] = [
  {
    id: "dec-1946",
    category: "Mốc giờ & Văn kiện",
    title: "Chuỗi mốc 1946 & Tháng 12/1946 (Câu 6)",
    questionNum: 6,
    trap: "Đừng nhầm ngày ban hành Chỉ thị TW Đảng (12/12) với đêm nổ súng Pháo đài Láng (19/12) và sáng phát thanh (20/12).",
    pairs: [
      ["06/03/1946", "Hiệp định sơ bộ Việt – Pháp"],
      ["14/09/1946", "Tạm ước Việt – Pháp"],
      ["12/12/1946", "Chỉ thị “Toàn dân kháng chiến” của Trung ương Đảng"],
      ["19/12/1946 (20h)", "Kháng chiến toàn quốc bùng nổ tại Pháo đài Láng; Hồ Chủ tịch viết Lời kêu gọi “Toàn quốc kháng chiến”"],
      ["20/12/1946 (sáng)", "Phát thanh Lời kêu gọi “Toàn quốc kháng chiến”"],
      ["Năm 1947", "Tác phẩm “Kháng chiến nhất định thắng lợi” (Trường Chinh)"],
    ],
  },
  {
    id: "two-strategies",
    category: "Cặp vai trò dễ nhầm",
    title: "Vai trò Hai miền tại Đại hội III 9/1960 (Câu 8)",
    questionNum: 8,
    trap: "Tránh đảo ngược hai cụm từ khóa: miền Bắc là “quyết định nhất”, miền Nam là “quyết định trực tiếp”.",
    pairs: [
      ["Cách mạng XHCN miền Bắc", "Vai trò QUYẾT ĐỊNH NHẤT đối với toàn bộ cách mạng Việt Nam và sự nghiệp thống nhất đất nước (căn cứ địa, hậu phương lớn)"],
      ["Cách mạng DTDCND miền Nam", "Vai trò QUYẾT ĐỊNH TRỰC TIẾP đối với sự nghiệp chống Mỹ cứu nước, giải phóng miền Nam, bảo vệ miền Bắc"],
      ["4 cơ sở gắn bó", "Cùng một Đảng lãnh đạo · Cùng mục tiêu chung · Giải quyết mâu thuẫn chung · Diễn ra trong quá trình cách mạng chung"],
    ],
  },
  {
    id: "dai-hoi-vi",
    category: "Bộ số & Đột phá",
    title: "Bộ số Đại hội VI tháng 12/1986 (Câu 11)",
    questionNum: 11,
    trap: "Nhớ đúng cấu trúc 4–4–3–5 và con số lạm phát 774,7% năm 1986.",
    pairs: [
      ["Lạm phát 1986", "774,7% (kinh tế khủng hoảng sâu sắc, mất cân đối trầm trọng)"],
      ["4 bài học kinh nghiệm", "Lấy dân làm gốc · Xuất phát từ thực tế & quy luật khách quan · Kết hợp sức mạnh dân tộc & thời đại · Xây dựng Đảng ngang tầm cầm quyền"],
      ["Đổi mới nhiều mặt", "Đổi mới tư duy (trước hết là tư duy kinh tế), tổ chức, đội ngũ cán bộ, phong cách lãnh đạo & công tác"],
      ["4 mục tiêu cụ thể", "Đủ tiêu dùng & có tích lũy · Cơ cấu kinh tế hợp lý · Chuyển biến tốt xã hội · Đảm bảo quốc phòng, an ninh"],
      ["3 chương trình kinh tế lớn", "Lương thực, thực phẩm · Hàng tiêu dùng · Hàng xuất khẩu (cụ thể hóa CNH chặng đầu)"],
      ["5 phương hướng KT-XH", "Bố trí lại cơ cấu SX & đầu tư · Củng cố QHSX XHCN & các thành phần KT · Đổi mới cơ chế quản lý · Phát huy KH-KT · Mở rộng kinh tế đối ngoại"],
    ],
  },
  {
    id: "dai-hoi-xiii",
    category: "Bộ số & Đột phá",
    title: "3 mốc & 3 đột phá Đại hội XIII 1/2021 (Câu 14)",
    questionNum: 14,
    trap: "Phân biệt rõ “theo hướng hiện đại” (2025) với “công nghiệp hiện đại” (2030), và mức thu nhập ở từng mốc.",
    pairs: [
      ["Thời gian & bối cảnh", "25/1 – 1/2/2021 tại Hà Nội · Sau 35 năm đổi mới, 30 năm Cương lĩnh · CMCN lần thứ 4 & đại dịch COVID-19"],
      ["Mốc 2025 (50 năm thống nhất)", "Đang phát triển · Công nghiệp THEO HƯỚNG hiện đại · VƯỢT QUA thu nhập trung bình thấp"],
      ["Mốc 2030 (100 năm Đảng)", "Đang phát triển · Công nghiệp HIỆN ĐẠI · Thu nhập TRUNG BÌNH CAO"],
      ["Mốc 2045 (100 năm nước)", "Nước PHÁT TRIỂN · Thu nhập CAO (đến giữa thế kỷ XXI theo định hướng XHCN)"],
      ["3 đột phá chiến lược", "1) Thể chế (KT thị trường định hướng XHCN, quản trị quốc gia) · 2) Nguồn nhân lực chất lượng cao (giáo dục, đãi ngộ nhân tài, KH-CN) · 3) Kết cấu hạ tầng (giao thông, BĐKH, thông tin & viễn thông/chuyển đổi số)"],
    ],
  },
  {
    id: "thanh-lap-dang",
    category: "Mốc giờ & Văn kiện",
    title: "Mốc 1911–1930, 8 quan điểm & Cương lĩnh (Câu 2 & 3)",
    questionNum: 2,
    trap: "Phân biệt 2 tác phẩm lớn (1925 vs 1927), Hội VNCMTN (6/1925), 3 tổ chức Cộng sản & 3 yếu tố thành lập Đảng.",
    pairs: [
      ["1911 · 1917 · 1919 · 1920", "Ra đi (1911) · CM tháng Mười Nga (1917) · Yêu sách 8 điểm Véc-xây (1919) · Sáng lập ĐCS Pháp, tán thành QT3 (1920)"],
      ["1925 & 1927", "Bản án chế độ thực dân Pháp (1925) · Hội VNCMTN (6/1925, phong trào “vô sản hóa”) · Đường Kách Mệnh (1927)"],
      ["3 tổ chức & 3 yếu tố", "Đông Dương CSĐ, An Nam CSĐ, Đông Dương CSLĐ · Kết hợp Chủ nghĩa Mác–Lênin + phong trào công nhân + phong trào yêu nước"],
      ["Cương lĩnh 2/1930 (Câu 3)", "Tư sản dân quyền CM & thổ địa CM → xã hội Cộng sản · Công nông là gốc; tiểu tư sản, trí thức, trung nông là bè bạn · Bạo lực cách mạng · Nam nữ bình quyền, phổ thông giáo dục công nông hóa"],
    ],
  },
  {
    id: "khang-chien-kien-quoc",
    category: "Cặp vai trò dễ nhầm",
    title: "Chỉ thị 25/11/1945 & 5 thành tựu 1930–nay (Câu 5 & 15)",
    questionNum: 5,
    trap: "Ở Câu 5 nhớ “trọng tâm bao trùm” là bảo vệ chính quyền và kẻ thù chính là Pháp; ở Câu 15 nhớ 5 thành tựu + 4 từ khóa ĐH XIII.",
    pairs: [
      ["Chỉ thị 25/11/1945 (Câu 5)", "Khẩu hiệu “Dân tộc trên hết, Tổ quốc trên hết” · Kẻ thù chính: thực dân Pháp (xâm lược Nam Bộ 23/9/1945) · Phản động: mềm dẻo sách lược, cứng rắn nguyên tắc"],
      ["Trọng tâm bao trùm (Câu 5)", "Củng cố và bảo vệ chính quyền cách mạng (trong 4 nhiệm vụ) · Lời Lênin: một cuộc cách mạng chỉ có giá trị khi nó biết tự bảo vệ nó"],
      ["5 thành tựu 1930–nay (Câu 15)", "1) CM Tháng Tám 1945 (nửa tháng, 2/9) · 2) Chống Pháp 1946–1954 (Điện Biên Phủ, Giơnevơ) · 3) Chống Mỹ 1954–1975 (Chiến dịch Hồ Chí Minh) · 4) Bảo vệ biên giới Tây Nam & phía Bắc sau 1975, nghĩa vụ quốc tế · 5) Đổi mới từ 1986 (ĐH VI → ĐH VIII 1996)"],
      ["Đánh giá ĐH XIII (Câu 15)", "“Cơ đồ, tiềm lực, vị thế và uy tín quốc tế”"],
    ],
  },
];
