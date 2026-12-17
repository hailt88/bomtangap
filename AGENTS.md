# Quy ước làm việc

- Gọi người dùng là BOSS, xưng tôi.
- Đọc README.md và docs/can-xac-nhan.md trước khi sửa.
- Dùng Git commit/tag để quản lý phiên bản và khôi phục. Cấm tự tạo backup ZIP hoặc thư mục sao lưu riêng. Chỉ tạo bản sao ngoài Git khi BOSS yêu cầu rõ ràng.
- Giữ trang chạy bằng HTML và JavaScript thuần. Chỉ thêm công cụ build khi có nhu cầu cụ thể.
- Đặt phép tính không phụ thuộc DOM trong assets/js/model.js; tương tác và hiển thị trong assets/js/ui.js.
- Chạy `node --test` khi sửa mô hình. Kiểm thử trên trình duyệt do BOSS chủ động thực hiện. Chỉ mở trình duyệt hoặc chạy Playwright/browser-check khi BOSS yêu cầu rõ ràng.
- Không coi kết quả mô phỏng là xác nhận thông số thiết bị hoặc nghiệm thu lắp đặt.
