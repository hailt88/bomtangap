# Phiên bản và khôi phục

- `baseline-original`: bốn tệp nguyên bản trước sắp xếp.
- `v0.1.0`: cấu trúc đầu tiên sau sắp xếp, giữ kết quả mô hình gốc.
- Mỗi tính năng hoặc sửa lỗi dùng một commit có mô tả và kiểm tra phù hợp. Ghi thay đổi đáng chú ý trong CHANGELOG.md, tạo tag khi có bản ổn định.
- Trước thay đổi lớn, tạo ZIP ngoài thư mục dự án, kèm SHA-256; lưu thêm bản sao ở thiết bị hoặc nơi lưu trữ khác nếu cần bảo vệ khi ổ đĩa hỏng.

## Bản sao trước sắp xếp

Đường dẫn máy hiện tại: `D:\leethanhhai\Docker_Cloud\BomTangApProject-backup-20261217-104646.zip`. Thư mục cùng tên chứa bốn tệp và `SHA256.json` để đối chiếu. Bản sao này nằm ngoài Git.

Để phục hồi an toàn: giải nén ZIP vào một thư mục mới, đối chiếu mã SHA-256 trong manifest, sau đó mở HTML tại đó. Hoặc chạy `git worktree add --detach ../BomTangApProject-original baseline-original` để xem bản gốc riêng mà không ghi đè mã đang làm.

Remote: https://github.com/hailt88/bomtangap.git. Không đưa mật khẩu, token, tệp cá nhân hoặc bản ZIP lặp lại vào repo.
