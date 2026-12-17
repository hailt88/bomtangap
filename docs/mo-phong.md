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
- Các hệ số giảm áp, dòng chạy quẩn, trào ống hơi, bơm nóng là quy tắc minh họa kế thừa. Chưa có đường đặc tính bơm hoặc hiệu chỉnh bằng số đo.
- Không mô phỏng nhiệt, giãn nở, mức nước bồn hoặc quá trình quá độ.

## Thêm tính năng

Đặt quy tắc tính toán trong model, cập nhật điều khiển và cách hiển thị trong ui, ghi giả định mới tại đây. Nếu thêm thiết bị, ưu tiên một danh mục dữ liệu dùng chung cho preset và vật tư khi thông số đã được xác nhận.

Chạy `node --test` với Node.js 22+. 18 ca hồi quy so sánh kết quả với bản gốc, bao gồm mất điện, bảo trì, lỗi bypass, van tổng, lọc, ống hơi, bơm nóng, cỡ ống và số vòi. Fixture được chụp từ tag `baseline-original` bằng `node scripts/capture-baseline.cjs`; chỉ tạo lại khi chủ động rà soát mốc gốc.

Kiểm tra trình duyệt sau thay đổi giao diện: tải trang, chuyển đủ 5 kịch bản, đổi preset/thanh trượt, nhấp van, bật/tắt vòi và sao chép vật tư. Kiểm thử tính toán không thay thế bước này.
