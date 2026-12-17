# Mô hình và phát triển

Trang mở trực tiếp bằng trình duyệt; CSS giao diện tiện ích và font hiện tải từ Tailwind CDN, Google Fonts. Cần mạng để hiển thị đầy đủ như bản gốc.

## Luồng mã

1. `assets/js/model.js` khai báo trạng thái và hàm `calculateMetrics(state)` trả về áp suất, lưu lượng và trạng thái nhánh.
2. `assets/js/ui.js` xử lý nút, thanh trượt và gọi mô hình; sau đó cập nhật SVG, cảnh báo, vật tư.
3. `assets/css/app.css` chứa CSS riêng. SVG tương tác giữ trong HTML để các ID và sự kiện hoạt động như trước.

Hai script là script thường, nạp theo thứ tự model rồi ui. Cách này giữ khả năng mở bằng `file://` và các sự kiện inline hiện có.

## Giả định đang dùng

- Áp tĩnh: chiều cao bồn × 0,0981 bar/m.
- Lưu lượng bơm tối đa đổi từ m³/h sang L/phút.
- Hệ số lọc bẩn 0,48; tổn thất ống theo cỡ 27/34/42; ngưỡng van lá lật/lò xo 0,10/0,45 bar.
- Các hệ số giảm áp, dòng chạy quẩn, bơm nóng là quy tắc minh họa kế thừa. Chưa có đường đặc tính bơm hoặc hiệu chỉnh bằng số đo.
- Không mô phỏng nhiệt, giãn nở, mức nước bồn hoặc quá trình quá độ.

## Thêm tính năng

Đặt quy tắc tính toán trong model, cập nhật điều khiển và cách hiển thị trong ui, ghi giả định mới tại đây. Nếu thêm thiết bị, ưu tiên một danh mục dữ liệu dùng chung cho preset và vật tư khi thông số đã được xác nhận.

Chạy `node --test` với Node.js 22+. Có 21 ca: 16 ca hồi quy bản gốc và 5 ca cho cấu hình/ống hơi, kịch bản, tùy chỉnh và vật tư. Hai kết quả ống hơi cũ áp dụng sai nhánh được thay bằng kiểm tra tính độc lập nhánh lạnh với ống hơi NLMT. Fixture gốc không bị ghi đè.

Kiểm tra trình duyệt sau thay đổi giao diện: tải trang, chuyển đủ 5 kịch bản, đổi preset/thanh trượt, nhấp van, bật/tắt vòi và sao chép vật tư. Kiểm thử tính toán không thay thế bước này.

## Quyết định v0.2.0

NLMT lấy nước trước bơm, ống hơi mặc định hở. Bỏ giảm áp/trào do ống hơi NLMT khỏi nhánh lạnh; từ v0.2.1 điều khiển ống hơi chuyển sang nhánh lạnh, không thay đổi ống hơi NLMT. Áp/lưu lượng mặc định không phải thông số Awashi đã xác minh.

Kiểm tra trình duyệt tùy chọn: cài playwright vào thư mục công cụ riêng; đặt PLAYWRIGHT_MODULE tới package đó; chạy node scripts/browser-check.cjs với Chrome đã cài. Đặt VISUAL_OUTPUT để lưu ảnh 5 kịch bản và báo cáo nhãn. Script thử viewport 1440/390 px, preset/tùy chỉnh, kịch bản, van, vòi và nút sao chép. Trang không cần công cụ này để sử dụng.

Trên màn hình nhỏ, SVG giữ chiều rộng tối thiểu 820 px và cuộn ngang để đọc nhãn.

## Bố trí được duyệt v0.2.1

Giữ ống thông khí nhánh lạnh Ø34 cao hơn đỉnh bồn chính; đầu trên co ngang Ø34, giảm Ø34 → Ø27 ngay trước van một chiều Ø27 nằm ngang. Chiều van cho khí ngoài đi vào ống, chặn nước thoát ra. Đường thoát hơi riêng của bình NLMT vẫn để hở. Chưa chốt số đo khoảng cao thực tế.

Trạng thái coldVentMode thuộc cụm lạnh, mặc định check_air; ventMode vẫn thuộc NLMT, mặc định open. Nút và ô chọn chỉ đổi coldVentMode. Chọn kịch bản đưa van lạnh về cấu hình đã duyệt. Mũi tên khí hiển thị khi bypass cấp tự chảy. Chế độ lạnh đóng/hở chỉ thử hình và vật tư; chưa tính cột nước, áp mở van, lượng khí hoặc trào miệng. Không khôi phục các hệ số giảm áp cũ khi chưa có mô hình/đo đạc phù hợp.

Kiểm tra trình duyệt xác minh cụm van lạnh cao hơn đỉnh bồn trên SVG, cỡ 34/27 và điều khiển lạnh không thay đổi đường hơi NLMT.
