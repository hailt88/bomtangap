# Mô phỏng hệ thống bơm tăng áp

Mô phỏng tương tác hệ thống cấp nước, bơm và bypass bằng HTML/JavaScript thuần. Phiên bản cấu trúc: v0.1.0.

Mở `bom-tang-ap-mo-phong.html` bằng trình duyệt. Cần mạng để tải Tailwind CDN và Google Fonts. Không cần cài dependency để mở trang.

## Tài liệu

- [Hệ thống và vật tư](docs/he-thong.md)
- [Lắp van nước nóng và sơ đồ](docs/lap-van-nuoc-nong.md)
- [Mô hình, kiến trúc và cách phát triển](docs/mo-phong.md)
- [Các điểm cần xác nhận](docs/can-xac-nhan.md)
- [Phiên bản, sao lưu và khôi phục](docs/quan-ly-phien-ban.md)
- [Lịch sử thay đổi](CHANGELOG.md)

## Cấu trúc

- `bom-tang-ap-mo-phong.html`: trang chính và SVG tương tác.
- `assets/css/app.css`: CSS riêng.
- `assets/js/model.js`: trạng thái và phép tính không phụ thuộc DOM.
- `assets/js/ui.js`: điều khiển, hiển thị, cảnh báo và bảng vật tư.
- `assets/diagrams/`: bản vẽ SVG và ảnh PNG đi kèm.
- `docs/`: hồ sơ kỹ thuật và quản lý.
- `tests/`: kiểm thử hồi quy; chạy `node --test` bằng Node.js 22+.

## Trạng thái

Mô phỏng mặc định dùng Delfino WZB-150A; hồ sơ gốc ghi Awashi ASm-150. BOSS chưa xác nhận cấu hình thực tế. Thông số và cách bố trí van trong hồ sơ cần được đối chiếu nguồn thiết bị và hiện trường trước khi áp dụng thi công. Phép tính đang giữ quy tắc minh họa của bản gốc.

Repo: https://github.com/hailt88/bomtangap