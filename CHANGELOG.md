# Lịch sử thay đổi

## v0.5.1 — 17/12/2026

- Sửa chiều mở lá van cấp NLMT, ra nóng và ống hơi lạnh, xoay quanh bản lề phía trên và nghiêng theo chiều dòng.
- Đóng van tổng sẽ dừng dòng qua nhánh cấp NLMT ở cả hai chiều. Lá van đúng chiều đóng khi áp bình cao hơn áp nguồn.
- Chuyển thao tác chọn chế độ lỗi sang ô chọn riêng để tránh vô tình đổi chế độ khi bấm biểu tượng van.
- Đồng bộ quy ước dùng Git commit/tag để khôi phục, chặn tự tạo backup ngoài Git và yêu cầu BOSS chủ động kiểm thử trình duyệt.
- Kiểm thử Node và kiểm tra hình học lá van. Kiểm thử hiển thị trên trình duyệt đang chờ BOSS thực hiện.

## v0.5.0 — 17/12/2026

- Bổ sung trạng thái lá van mở/đóng theo chiều dòng cho van một chiều cấp NLMT, ống hơi lạnh và đường nước nóng ra.
- Thêm van khóa đóng/mở riêng trên đường nóng ra của bình NLMT; khi khóa, dòng nóng về WC dừng nhưng cột áp bình vẫn được giữ trong mô hình.
- Thêm kiểm thử trạng thái van và cập nhật vật tư/tài liệu; không tự chạy Playwright hoặc mở trình duyệt.

## v0.4.0 — 17/12/2026

- Bổ sung mô phỏng chuyển tiếp cột nước/túi khí khi bơm bật, tắt chuyển sang bypass và bật lại; hiển thị hút khí, áp tại vòi và tràn theo thời gian.
- Thêm lớp hiển thị cột nước/khí động trên SVG, nút chạy chu kỳ và đặt lại; giữ mô hình cân bằng v0.3.0 làm trạng thái tĩnh.
- Thêm kiểm thử Node cho hai pha bơm/bypass và kiểm tra Chrome cho chu kỳ giao diện; ghi rõ giới hạn minh họa, chưa hiệu chỉnh số đo hiện trường.

## v0.3.0 — 17/12/2026

- Bổ sung cân bằng cột nước/túi khí ống hơi lạnh, ngưỡng hút khí, tràn miệng hở và ghép tải nguồn bơm.
- Thêm đầu vào giả định và bảng so sánh 6 trường hợp bơm/bypass, không áp dụng hệ số phạt tùy ý khi khóa hơi.
- Thêm van một chiều cấp NLMT Ø27, chiều nguồn → bình, mô phỏng chặn ngược/hỏng/lắp ngược; giữ riêng van ra và ống hơi bình.
- Tuyến ống NLMT vào/ra vuông góc; nước nóng dự trữ không tự mất khi khóa đầu cấp.
- 30 ca tự động, mở rộng kiểm tra Chrome cho điều khiển thủy lực, sơ đồ và chiều dòng; lưu giả định/nguồn tham khảo trong docs/mo-hinh-thuy-luc.md.

## v0.2.1 — 17/12/2026

- Khôi phục thông khí lạnh theo wireframe BOSS duyệt: ống/co Ø34, giảm xuống van một chiều Ø27 nằm ngang, hút khí vào và chặn nước ra.
- Vẽ cụm đầu trên cao hơn đỉnh bồn chính; giữ riêng ống hơi NLMT để hở.
- Tách điều khiển lạnh/NLMT, cập nhật vật tư/tài liệu, kiểm tra cao độ và tính độc lập hai nhánh.

## v0.2.0 — 17/12/2026

- Cập nhật Awashi ASm-150, NLMT trước bơm, ống hơi hở, chính/bypass 34 và nhánh nóng 27 theo BOSS xác nhận.
- Tách ống hơi NLMT khỏi trục lạnh trong sơ đồ và phép tính; bỏ giảm áp/trào bơm lạnh do ống hơi NLMT.
- Kịch bản đặt lại van/sự cố, giữ thông số và nhu cầu; chỉnh áp/lưu lượng dùng tên bơm tùy chỉnh.
- Sửa nhãn chồng nhau trên bypass, WC, nước nóng và rắc-co; bổ sung kiểm tra trình duyệt.
- Vật tư phản ánh cỡ ống từng nhánh; thông số chưa xác minh ghi là minh họa.

## v0.1.0 — 17/12/2026

- Lưu mốc bốn tệp gốc và tạo bản sao ZIP ngoài repo.
- Tách CSS, phép tính độc lập và mã giao diện; giữ tên trang HTML để tiếp tục mở như trước.
- Tách tài liệu hệ thống, lắp van, mô hình, phiên bản và danh sách điểm cần xác nhận.
- Gom SVG/PNG vào assets/diagrams, bổ sung liên kết tài liệu.
- Thêm 18 ca hồi quy tính toán so với bản gốc.
