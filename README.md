# Mô phỏng hệ thống bơm tăng áp

Mô phỏng tương tác hệ thống cấp nước, bơm và bypass bằng HTML/JavaScript thuần. Phiên bản: v0.2.1.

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

BOSS đã xác nhận Awashi ASm-150; NLMT trước bơm, ống hơi hở; chính/bypass Ø34, cấp NLMT giảm Ø34 → Ø27, nóng xuống Ø27. Chỉ minh họa, không mô phỏng mức bồn/cạn nước. Áp và lưu lượng còn là giả định; xem [thông tin còn thiếu](docs/can-xac-nhan.md).

Giữ ống thông khí nhánh lạnh Ø34 cao hơn đỉnh bồn chính; đầu trên co ngang Ø34, giảm Ø34 → Ø27 ngay trước van một chiều Ø27 nằm ngang. Chiều van cho khí ngoài đi vào ống, chặn nước thoát ra. Đường thoát hơi riêng của bình NLMT vẫn để hở. Chưa chốt số đo khoảng cao thực tế.

Repo: https://github.com/hailt88/bomtangap
