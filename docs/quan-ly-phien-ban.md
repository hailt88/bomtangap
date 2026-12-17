# Phiên bản và khôi phục

- `baseline-original`: bốn tệp nguyên bản trước sắp xếp.
- `v0.1.0`: cấu trúc đầu tiên sau sắp xếp, giữ kết quả mô hình gốc.
- Mỗi tính năng hoặc sửa lỗi dùng một commit có mô tả và kiểm tra phù hợp. Ghi thay đổi đáng chú ý trong CHANGELOG.md, tạo tag khi có bản ổn định.
- Quản lý phiên bản và khôi phục bằng Git commit/tag. Cấm tự tạo backup ZIP hoặc thư mục sao lưu riêng. Chỉ tạo bản sao ngoài Git khi BOSS yêu cầu rõ ràng.

Các bản sao được liệt kê bên dưới là hồ sơ lịch sử đã tạo trước quy định này.

## Phiên bản v0.5.1

Tag `v0.5.1` chứa bản sửa dòng cấp NLMT khi đóng van tổng, chiều mở lá van và quy ước vận hành đã đồng bộ. Đối chiếu thay đổi bằng `git diff v0.5.0 v0.5.1`. Xem phiên bản trước bằng `git show v0.5.0:<đường-dẫn-tệp>`, hoặc khôi phục một thay đổi đã commit bằng `git revert <commit>` sau khi kiểm tra working tree.

## Bản sao trước sắp xếp

Đường dẫn máy hiện tại: `D:\leethanhhai\Docker_Cloud\BomTangApProject-backup-20261217-104646.zip`. Thư mục cùng tên chứa bốn tệp và `SHA256.json` để đối chiếu. Bản sao này nằm ngoài Git.

Để phục hồi an toàn: giải nén ZIP vào một thư mục mới, đối chiếu mã SHA-256 trong manifest, sau đó mở HTML tại đó. Hoặc chạy `git worktree add --detach ../BomTangApProject-original baseline-original` để xem bản gốc riêng mà không ghi đè mã đang làm.

Remote: https://github.com/hailt88/bomtangap.git. Không đưa mật khẩu, token, tệp cá nhân hoặc bản ZIP lặp lại vào repo.

## Bản sao trước cập nhật v0.2.0

ZIP ngoài repo: D:/leethanhhai/Docker_Cloud/BomTangApProject-before-config-20261217-105922.zip.

SHA-256: A73CD26217EE621C91C7EC5EA62B5326A0A6F535BA489DEF3F3F9C73B826C5C1.

Giải nén vào thư mục mới; hoặc tạo worktree tại tag v0.1.0 để xem bản trước cập nhật. Không giải nén đè thư mục đang làm việc. Tag v0.2.0 lưu bản cấu hình đã xác nhận và sửa nhãn.

## Bản sao trước cập nhật v0.2.1

ZIP: D:/leethanhhai/Docker_Cloud/BomTangApProject-before-cold-vent-20261217-111534.zip.

SHA-256: 7AA8DD69AE48D4C9F6392790B27081A7050973DC8E948D50882603A683E3C4EC.

Giải nén vào thư mục mới hoặc tạo worktree tại tag v0.2.0 để xem bản trước sửa. Tag v0.2.1 lưu cụm thông khí lạnh được duyệt và giữ đường hơi bình nóng.

## Bản sao trước cập nhật v0.3.0

ZIP: D:/leethanhhai/Docker_Cloud/BomTangApProject-before-hydraulics-20261217-112639.zip.

SHA-256: 0436486DEF6BA9DD7012512A175E6161839BBD27CDCCA5D28B5C426CF8C93A61.

Giải nén vào thư mục mới hoặc tạo worktree tại v0.2.1 để xem bản trước sửa. Tag v0.3.0 lưu mô hình cân bằng ống hơi, van cấp NLMT và đường ống vuông góc.

## Bản sao trước bổ sung mô phỏng chuyển tiếp v0.4.0

ZIP: `D:/leethanhhai/Docker_Cloud/BomTangApProject-before-transient-20261217-115223.zip`.

SHA-256: `22102D83669AA05508E27DB60D073E2E5D19A2800C21EACDA4EFF5B25A5E462D`.

Đây là bản sao ngoài repo được tạo trước khi sửa mã; giải nén vào thư mục mới để review/khôi phục, không giải nén đè lên working tree hiện tại.

## Bản sao trước bổ sung trạng thái lá van v0.5.0

ZIP: `D:/leethanhhai/Docker_Cloud/BomTangApProject-before-check-valves-20261217-120814.zip`.

SHA-256: `CBA28C28574CF2B9DB873260E75806C9C7D25C60673FA7077B74781FF5692898`.
