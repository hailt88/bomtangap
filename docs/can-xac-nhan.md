# Các điểm cần xác nhận

Các mục dưới đây được phát hiện khi rà soát ngày 17/12/2026. Chưa có xác nhận hiện trường hoặc tài liệu nhà sản xuất.

| Mã | Nội dung | Cách xử lý tiếp |
| --- | --- | --- |
| CFG-01 | Hồ sơ ghi Awashi ASm-150; mô phỏng dùng Delfino WZB-150A. | BOSS xác nhận thiết bị thực tế, lưu ảnh nhãn và thông số nguồn. |
| CFG-02 | Hồ sơ mô tả van ống hơi NLMT; mô phỏng có van hút khí và nhánh NLMT tách trước bơm. | Đối chiếu sơ đồ thực tế, loại bình và yêu cầu thông hơi của nhà sản xuất trước khi cập nhật hướng dẫn. |
| SIM-01 | `vSupply` điều khiển dòng cấp vào bồn trên hình; mô hình không tính tồn lượng nước trong bồn theo thời gian. | Xác định có cần mô phỏng mức bồn/cạn nước trước khi đưa van này vào phép tính đầu ra. |
| SIM-02 | Bảng vật tư đổi cỡ van một chiều theo lựa chọn ống, nhưng nhiều phụ kiện vẫn cố định cỡ 34. | Xác định lựa chọn cỡ ống áp dụng cho toàn tuyến hay riêng trục; bổ sung côn chuyển nếu cần. |
| SIM-03 | Một số chẩn đoán và thông số mua sắm vẫn gắn cố định Delfino 150W, Hmax 25m, ren 34, nhiệt độ 80°C. | Chuyển sang danh mục cấu hình sau khi xác minh nguồn thông số. |
| SIM-04 | Chọn kịch bản chỉ đặt lại một phần trạng thái; đổi thanh trượt có thể đổi tên bơm nhưng giữ công nghệ bơm trước đó. | Quy định rõ kịch bản đặt lại toàn bộ hay giữ tùy chỉnh; sau đó bổ sung kiểm thử chuyển trạng thái. |

Việc tách cấu trúc giữ nguyên kết quả tính toán gốc. Các hệ số, ngưỡng cảnh báo và chữ “ĐẠT CHUẨN” trong giao diện chưa phải bằng chứng kiểm định kỹ thuật.
