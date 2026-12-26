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
    title: "Chuỗi mốc 1946 – đầu 1947 (Câu 6 · PDF Câu 4)",
    questionNum: 6,
    trap: "Theo tài liệu mới: tối hậu thư 18/12, bùng nổ đêm 19/12, Lời kêu gọi 20/12, Chỉ thị Toàn dân kháng chiến 22/12/1946.",
    pairs: [
      ["06/03/1946", "Hiệp định sơ bộ Việt – Pháp"],
      ["14/09/1946", "Tạm ước Việt – Pháp"],
      ["Cuối tháng 10/1946", "Pháp liên tiếp bội ước, hành động quân sự chuẩn bị kịch bản đảo chính"],
      ["18/12/1946", "Pháp đưa tối hậu thư, đặt thời hạn 24 giờ sẽ nổ súng"],
      ["19/12/1946 (đêm)", "Kháng chiến toàn quốc bùng nổ tại Pháo Đài Láng"],
      ["20/12/1946", "Lời kêu gọi “Toàn quốc kháng chiến” của Hồ Chủ tịch"],
      ["22/12/1946", "Chỉ thị “Toàn dân kháng chiến” của Trung ương Đảng"],
      ["Đầu năm 1947", "Tác phẩm “Kháng chiến nhất định thắng lợi” (Trường Chinh)"],
    ],
  },
  {
    id: "two-strategies",
    category: "Cặp vai trò dễ nhầm",
    title: "Vai trò Hai miền tại Đại hội III 9/1960 (Câu 8 · PDF Câu 5)",
    questionNum: 8,
    trap: "Không đảo ngược hai cụm từ khóa: miền Bắc là “quyết định nhất”, miền Nam là “quyết định trực tiếp”.",
    pairs: [
      ["Cách mạng XHCN miền Bắc", "Vai trò QUYẾT ĐỊNH NHẤT đối với toàn bộ cách mạng Việt Nam và sự nghiệp thống nhất đất nước (căn cứ địa, hậu phương lớn)"],
      ["Cách mạng DTDCND miền Nam", "Vai trò QUYẾT ĐỊNH TRỰC TIẾP đối với sự nghiệp chống Mỹ cứu nước, giải phóng miền Nam, bảo vệ miền Bắc"],
      ["4 cơ sở gắn bó", "1 Đảng duy nhất lãnh đạo & 1 quân đội thống nhất tiến hành · 1 quá trình CM chung · Mục tiêu chung · Giải quyết mâu thuẫn chung với Mỹ & tay sai"],
      ["Thống nhất & triển vọng", "Kiên trì hòa bình theo tinh thần Hiệp nghị Giơ-ne-vơ, sẵn sàng đối phó âm mưu địch; gay go, gian khổ, lâu dài nhưng nhất định thắng lợi"],
    ],
  },
  {
    id: "dai-hoi-vi",
    category: "Bộ số & Đột phá",
    title: "Bộ số Đại hội VI tháng 12/1986 (Câu 11 · PDF Câu 6)",
    questionNum: 11,
    trap: "Nhớ đúng cấu trúc 4–4–3–5 và con số lạm phát 774,7% năm 1986.",
    pairs: [
      ["Lạm phát 1986", "774,7% (kinh tế khủng hoảng sâu sắc, mất cân đối trầm trọng sau 10 năm 1975–1985)"],
      ["4 bài học kinh nghiệm", "Lấy dân làm gốc · Xuất phát từ thực tế & quy luật khách quan · Kết hợp sức mạnh dân tộc & thời đại · Xây dựng Đảng ngang tầm cầm quyền"],
      ["Đổi mới nhiều mặt", "Đổi mới tư duy (trước hết là tư duy kinh tế), tổ chức, đội ngũ cán bộ, phong cách lãnh đạo & công tác"],
      ["4 mục tiêu cụ thể", "Đủ tiêu dùng & có tích lũy · Cơ cấu kinh tế hợp lý · Chuyển biến tốt xã hội · Đảm bảo quốc phòng và an ninh"],
      ["3 chương trình kinh tế lớn", "Lương thực, thực phẩm · Hàng tiêu dùng · Hàng xuất khẩu (cụ thể hóa CNH chặng đầu)"],
      ["5 phương hướng KT–XH", "Cơ cấu SX & đầu tư · QHSX XHCN & thành phần KT · Cơ chế quản lý kinh tế · Động lực KH–KT · Mở rộng kinh tế đối ngoại"],
    ],
  },
  {
    id: "dai-hoi-xiii",
    category: "Bộ số & Đột phá",
    title: "3 mốc & 3 đột phá Đại hội XIII 1/2021 (Câu 14 · PDF Câu 8)",
    questionNum: 14,
    trap: "Phân biệt rõ “theo hướng hiện đại” (2025) với “công nghiệp hiện đại” (2030), và trọng điểm 3 đột phá.",
    pairs: [
      ["Thời gian & bối cảnh", "25/01 – 01/02/2021 tại Hà Nội · Sau 35 năm đổi mới, 30 năm Cương lĩnh 1991 · Đại dịch Covid-19"],
      ["Mốc 2025", "Nước đang phát triển · Công nghiệp THEO HƯỚNG hiện đại · VƯỢT QUA thu nhập trung bình thấp"],
      ["Mốc 2030 (100 năm Đảng)", "Nước đang phát triển · Công nghiệp HIỆN ĐẠI · Thu nhập TRUNG BÌNH CAO"],
      ["Mốc 2045 (100 năm nước)", "Nước PHÁT TRIỂN · Thu nhập CAO (đến giữa thế kỷ XXI theo định hướng XHCN)"],
      ["Đột phá 1 · Thể chế", "KTTT định hướng XHCN · Tháo gỡ rào cản, cải cách hành chính · Lấy quyền và lợi ích hợp pháp của người dân, doanh nghiệp làm trọng tâm"],
      ["Đột phá 2 · Nhân lực", "Chất lượng cao (lãnh đạo, quản lý, lĩnh vực then chốt) · KH–CN, đổi mới sáng tạo · Khơi dậy khát vọng, lòng tự hào dân tộc, ý chí tự cường"],
      ["Đột phá 3 · Hạ tầng", "Đường bộ cao tốc, hạ tầng năng lượng, hạ tầng số, đô thị lớn · Thích ứng biến đổi khí hậu (đặc biệt vùng Đồng bằng sông Cửu Long)"],
    ],
  },
  {
    id: "thanh-lap-dang",
    category: "Mốc giờ & Văn kiện",
    title: "Mốc 1858–1930 & Cương lĩnh Hồ Chí Minh (Câu 2 & 3 · PDF Câu 1–2)",
    questionNum: 2,
    trap: "Chú ý mốc 7/1920, 12/1920, Hội VNCMTN (6/1925, Cộng sản đoàn, báo Thanh niên), 06/01–07/02/1930 và kết hợp biện chứng 3 yếu tố.",
    pairs: [
      ["1858 · 1911 · 1917", "Pháp nổ súng xâm lược (1858) · Ra đi sang phương Tây (1911) · CM Tháng 10 Nga (1917)"],
      ["07/1920 & 12/1920", "Đọc Luận cương Lê-nin (“vui mừng đến phát khóc”) · Gia nhập QTCS, tham gia sáng lập ĐCS Pháp (12/1920)"],
      ["1922–1927 & 06/1925", "Bản án chế độ thực dân Pháp (1922–1925), Đường kách mệnh (1925–1927) · Hội VNCMTN (6/1925, Cộng sản đoàn, báo Thanh niên, “vô sản hóa”)"],
      ["06/01–07/02/1930", "Hội nghị hợp nhất 3 tổ chức CS (Đông Dương CSĐ, An Nam CSĐ, Đông Dương CSLĐ) tại Cửu Long, Hương Cảng · Kết hợp biện chứng 3 yếu tố"],
      ["Cương lĩnh 2/1930 (Câu 3)", "Công nông là gốc, trí thức học trò là bầu bạn; thu phục/trung lập trung–tiểu địa chủ, tư sản dân tộc; đánh đổ Đại Việt · Liên kết quần chúng vô sản Pháp · Gần 100 năm còn giá trị"],
    ],
  },
  {
    id: "khang-chien-kien-quoc",
    category: "Cặp vai trò dễ nhầm",
    title: "Chỉ thị 25/11/1945 & 6 thành tựu 1930–2026 (Câu 5 & 15)",
    questionNum: 5,
    trap: "Câu 5 nhớ “trọng tâm bao trùm” là bảo vệ chính quyền; Câu 15 nhớ đủ 6 thành tựu và mốc thu nhập trung bình cao 2026 / Nghị quyết 19 (28/7/2026).",
    pairs: [
      ["Chỉ thị 25/11/1945 (Câu 5)", "Khẩu hiệu “Dân tộc trên hết, Tổ quốc trên hết” · Kẻ thù chính: thực dân Pháp (23/9/1945) · Phản động: mềm dẻo sách lược, cứng rắn nguyên tắc"],
      ["Trọng tâm bao trùm (Câu 5)", "Củng cố và bảo vệ chính quyền cách mạng · “Dựng nước phải đi đôi với giữ nước” · Lênin: biết tự bảo vệ nó"],
      ["6 thành tựu 1930–nay (Câu 15)", "1) GPDT 1930–1945 & CM Tháng Tám · 2) Chống Pháp (Điện Biên Phủ 1954) & chống Mỹ (Xuân 1975) · 3) Bảo vệ biên giới Tây Nam & phía Bắc · 4) Đổi mới 1986 sang KTTT có quản lý Nhà nước · 5) Hội nhập quốc tế & đánh giá ĐH XIII · 6) Kỷ nguyên vươn mình"],
      ["ĐH XIII & Dấu mốc 2026", "“Cơ đồ, tiềm lực, vị thế và uy tín quốc tế” · Đạt thu nhập trung bình cao năm 2026 · Nghị quyết số 19 (28/7/2026)"],
    ],
  },
];
