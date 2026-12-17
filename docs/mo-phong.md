# Mô hình và phát triển

Trang mở trực tiếp bằng trình duyệt; CSS giao diện tiện ích và font hiện tải từ Tailwind CDN, Google Fonts. Cần mạng để hiển thị đầy đủ như bản gốc.

## Luồng mã

1. `assets/js/hydraulics.js` tính cân bằng cột nước/túi khí, lưu lượng tràn và chiều van cấp NLMT; xem [công thức và giả định](mo-hinh-thuy-luc.md). `assets/js/model.js` khai báo trạng thái và hàm `calculateMetrics(state)` trả về áp suất, lưu lượng và trạng thái nhánh.
2. `assets/js/ui.js` xử lý nút, thanh trượt và gọi mô hình; sau đó cập nhật SVG, cảnh báo, vật tư.
3. `assets/css/app.css` chứa CSS riêng. SVG tương tác giữ trong HTML để các ID và sự kiện hoạt động như trước.

Ba script thường được nạp theo thứ tự hydraulics → model → ui. Cách này giữ khả năng mở bằng `file://` và các sự kiện inline hiện có.

## Giả định đang dùng

- Áp tĩnh: chiều cao bồn × 0,0981 bar/m.
- Lưu lượng bơm tối đa đổi từ m³/h sang L/phút.
- Hệ số lọc bẩn 0,48; tổn thất ống theo cỡ 27/34/42; ngưỡng van lá lật/lò xo 0,10/0,45 bar.
- Các hệ số giảm áp, dòng chạy quẩn, bơm nóng là quy tắc minh họa kế thừa. Chưa có đường đặc tính bơm hoặc hiệu chỉnh bằng số đo.
- Chu kỳ chuyển tiếp cột nước/túi khí dùng đáp ứng bậc một với thời gian giả định. Nhiệt, giãn nở và mức nước bồn nằm ngoài phạm vi hiện tại.

## Thêm tính năng

Đặt quy tắc tính toán trong model, cập nhật điều khiển và cách hiển thị trong ui, ghi giả định mới tại đây. Nếu thêm thiết bị, ưu tiên một danh mục dữ liệu dùng chung cho preset và vật tư khi thông số đã được xác nhận.

Chạy `node --test` với Node.js 22+. Hiện có 35 ca, gồm hồi quy nhánh lạnh, cấu hình và vật tư, thủy lực cân bằng, chuyển tiếp và trạng thái van. Ca đóng van tổng kiểm tra dòng cấp NLMT bằng 0 và lá van đúng chiều đóng trong khi bình vẫn cấp nước nóng qua đường ra đang mở.

Trang có chu kỳ minh họa 4 giây bơm bật → 4 giây bypass tự chảy → 4 giây bơm bật lại. Chu kỳ cập nhật cột nước, áp túi khí, Q lạnh, khí nạp và Q tràn theo từng frame; có nút Đặt lại để khôi phục trạng thái ban đầu.

Ba lá van một chiều được minh họa riêng trên SVG: van cấp NLMT mở theo chiều nguồn → bình, van ống hơi lạnh mở khi nhánh hút khí cần nạp, và van ra nóng mở khi có dòng bình → WC. Van khóa đường nóng ra là điều khiển riêng; khi đóng, dòng nóng về WC bằng 0 nhưng cột áp dự trữ trong bình vẫn giữ nguyên.

Từ v0.5.1, lá van xoay quanh đầu trên cố định và nghiêng xuôi dòng. Van cấp NLMT mở sang phải, van ra nóng và van hơi lạnh mở sang trái. Đóng van tổng dừng dòng giữa hai bồn. Chọn chế độ lỗi trong ô chọn riêng của van cấp NLMT.

Kiểm tra trình duyệt là bước thủ công do BOSS chủ động thực hiện khi cần: tải trang, chuyển đủ 5 kịch bản, đổi preset/thanh trượt, nhấp van, bật/tắt vòi và sao chép vật tư. Tôi không tự mở trình duyệt và không tự chạy Playwright/browser-check; chỉ thực hiện khi BOSS yêu cầu rõ ràng. Kiểm thử tính toán không thay thế bước này.

## Quyết định v0.2.0

NLMT lấy nước trước bơm, ống hơi mặc định hở. Bỏ giảm áp/trào do ống hơi NLMT khỏi nhánh lạnh; từ v0.2.1 điều khiển ống hơi chuyển sang nhánh lạnh, không thay đổi ống hơi NLMT. Áp/lưu lượng mặc định không phải thông số Awashi đã xác minh.

Playwright/browser-check chỉ là công cụ tùy chọn dành cho phiên được BOSS yêu cầu trực tiếp: cài playwright vào thư mục công cụ riêng; đặt PLAYWRIGHT_MODULE tới package đó; chạy `node scripts/browser-check.cjs` với Chrome đã cài. Đặt VISUAL_OUTPUT để lưu ảnh 5 kịch bản và báo cáo nhãn. Trang không cần công cụ này để sử dụng và tôi không tự khởi chạy công cụ này.

Trên màn hình nhỏ, SVG giữ chiều rộng tối thiểu 820 px và cuộn ngang để đọc nhãn.

## Bố trí được duyệt v0.2.1 (lịch sử)

Giữ ống thông khí nhánh lạnh Ø34 cao hơn đỉnh bồn chính; đầu trên co ngang Ø34, giảm Ø34 → Ø27 ngay trước van một chiều Ø27 nằm ngang. Chiều van cho khí ngoài đi vào ống, chặn nước thoát ra. Đường thoát hơi riêng của bình NLMT vẫn để hở. Chưa chốt số đo khoảng cao thực tế.

Trạng thái coldVentMode thuộc cụm lạnh, mặc định check_air; ventMode vẫn thuộc NLMT, mặc định open. Nút và ô chọn chỉ đổi coldVentMode. Chọn kịch bản đưa van lạnh về cấu hình đã duyệt. Ở v0.2.1, mũi tên khí chỉ theo kịch bản và chưa tính thủy lực. Từ v0.3.0 đã thay bằng mô hình cân bằng cột nước/túi khí và điều kiện chênh áp; xem tài liệu mới liên kết ở trên.

Kiểm tra trình duyệt xác minh cụm van lạnh cao hơn đỉnh bồn trên SVG, cỡ 34/27 và điều khiển lạnh không thay đổi đường hơi NLMT.

## v0.3.0

Ống hơi lạnh đã tham gia phép tính: khí nén/giãn theo Boyle, ngưỡng mở hút khí, cột nước cân bằng và tràn miệng hở có ghép tải bơm. Hai trường hợp van tốt/khóa kín không bị ép phải khác áp vòi ở cân bằng. Van cấp NLMT tính riêng từ áp nguồn trước bơm và cột áp bình, có bốn trạng thái. Các thông số chưa đo và giới hạn mô hình ghi tại [mô hình thủy lực](mo-hinh-thuy-luc.md).
