# HUST History — Phiên bản Android APK (Capacitor)

Ứng dụng ôn tập 8 câu tự luận Lịch sử Đảng Cộng sản Việt Nam (44 ý chuẩn hóa) được đóng gói cho Android từ mã nguồn gốc `d:\HUST-History-v1.2-source` (giữ nguyên bản web gốc không bị thay đổi).

## Dữ liệu đáp án theo `LSĐ_2026.1.pdf`
- **Toàn bộ 8 câu ôn tập**: Đáp án được cập nhật 100% theo tài liệu **`LSĐ_2026.1.pdf`** (Câu 1–6 và Câu 8–9, trang 1–16).
- **44 khóa tiến độ giữ nguyên**: Giữ nguyên ID câu `[2, 3, 5, 6, 8, 11, 14, 15]` và 44 khóa `[5, 5, 5, 5, 5, 6, 7, 6]`, tương thích ngược với dữ liệu đã lưu và mã tiến độ `HH1-`.

## Nâng cấp dành riêng cho Android Mobile
- **Sửa lỗi hiển thị & lưu trữ mobile**:
  - Giữ badge trạng thái (`Đã thuộc` / `X/Y ý`) và nhãn `Câu X` trên Dòng thời gian ở mọi kích thước màn hình.
  - Đảm bảo `select`, `input`, `textarea` có cỡ chữ `>= 16px`, vùng nhập dùng `dvh`, hỗ trợ `safe-area-inset-*`.
  - Debounce `save()` (400ms) qua **Capacitor Preferences + IndexedDB + localStorage**, flush ngay khi app vào nền (`appStateChange`, `visibilitychange`, `pagehide`).
  - Lưu tạm trạng thái đang làm của **Điền khuyết** và **Sắp xếp**; xử lý nút **Back vật lý** trên Android.
- **Thu gọn thao tác 1 tay**:
  - **Thi thử mặc định Chế độ thi trên giấy (Paper Mode)**: giữ sáng màn hình, chạy đồng hồ 60 phút, ghi chú dàn ý tùy chọn, nộp bài mở thẳng bảng tự chấm `Đủ ý / Thiếu` không tự đánh trượt ô trống.
  - **Điền khuyết Word Bank**: chạm 1 chạm từ 5 mảnh từ gợi ý (có nút chuyển sang `Tự gõ` chấp nhận không dấu).
  - **Gộp 3 chặng học**: `1. Đọc & Dàn ý` (`Bài tổng hợp / Ôn nhanh / Sơ đồ ý` + nút `Bản PDF`) → `2. Luyện nhớ` (`Từ khóa / Điền khuyết / Sắp xếp`) → `3. Tự chấm`.
  - **Chuyển tiến độ bằng mã ngắn `HH1-...`**: Sao chép / Dán mã qua tin nhắn; Xuất/Nhập file JSON nằm trong mục `Nâng cao`.
- **Tính năng tối ưu Android**:
  - **Thẻ nhớ vuốt 1 tay (Swipe Flashcards)** kèm Haptics (`Đã nhớ` phải / `Cần ôn` trái).
  - **Ôn nhanh hôm nay (5 phút)** (5–10 thẻ ưu tiên Sổ sai + đến hạn) & **Chuỗi ngày học (Streak)**.
  - **Chế độ Đọc đêm**: `Sáng` / `Vàng dịu` / `Tối`.
  - **Nghe ôn thụ động (TTS tiếng Việt)**: đọc `Ôn nhanh` hoặc `Bài tổng hợp`, tốc độ `1x / 1.25x / 1.5x`, tự chuyển câu tiếp theo, hẹn giờ tắt `15 / 30 phút`.
  - **Bảng Chống nhầm trước giờ thi**: tổng hợp chuỗi mốc `18/12–19/12–20/12–22/12/1946`, cặp `quyết định nhất` vs `quyết định trực tiếp`, bộ số Đại hội VI (`774,7%`, 4–4–3–5), mốc `2025 / 2030 / 2045` & 3 đột phá Đại hội XIII, dấu mốc 2026 & Nghị quyết số 19 (28/7/2026).
  - **Keep Awake + Chuông/Rung** khi thi thử / đếm giờ tập trung, cùng **Thông báo nhắc ôn hàng ngày** (`@capacitor/local-notifications`).

## Kiểm thử & Đồng bộ sẵn sàng
```powershell
npm test
npm run build
npx cap sync android
```

## Các bước còn lại để xuất file `.apk` (khi cài đủ môi trường build Android)
Máy hiện tại đã có **Node v24.19.0** và **npm 11.17.0**, nhưng chưa cài **JDK (17/21)** và **Android SDK (`ANDROID_HOME`)**. Để build APK debug:
1. Cài **JDK 21** (ví dụ Eclipse Temurin JDK 21) và cấu hình `JAVA_HOME`.
2. Cài **Android Studio** (hoặc Android SDK Command-line Tools + Platform SDK 35 + Build-Tools), đặt biến môi trường `ANDROID_HOME` (thường là `%LOCALAPPDATA%\Android\Sdk`).
3. Chạy lệnh build APK debug:
   ```powershell
   cd D:\HUST-History-mobile-apk\android
   .\gradlew.bat assembleDebug
   ```
4. File APK đầu ra sẽ nằm tại:
   `D:\HUST-History-mobile-apk\android\app\build\outputs\apk\debug\app-debug.apk`
