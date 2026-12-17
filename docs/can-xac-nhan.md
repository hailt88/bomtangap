# Cấu hình đã xác nhận và thông tin còn thiếu

BOSS xác nhận ngày 17/12/2026:

| Mục | Quyết định | Trạng thái |
| --- | --- | --- |
| CFG-01 | Bơm Awashi ASm-150. | Đã cập nhật tên; chưa có nhãn máy xác minh hiệu năng/đầu nối. |
| CFG-02 | NLMT cấp trước bơm, ống hơi hở. | Đã vẽ riêng ống hơi NLMT và bỏ ảnh hưởng sai lên áp bơm lạnh. |
| CFG-03 | Giữ ống thông khí nhánh lạnh Ø34 cao hơn đỉnh bồn chính; đầu trên co ngang Ø34, giảm Ø34 → Ø27 ngay trước van một chiều Ø27 nằm ngang. Chiều van cho khí ngoài đi vào ống, chặn nước thoát ra. Đường thoát hơi riêng của bình NLMT vẫn để hở. Chưa chốt số đo khoảng cao thực tế. | BOSS duyệt wireframe, đã khôi phục trên sơ đồ và bổ sung vật tư/cấu hình riêng với NLMT. |
| CFG-04 | BOSS yêu cầu thêm van một chiều cấp vào NLMT và ống vào/ra vuông góc. | Đã thêm van Ø27 sau giảm, chiều nguồn → bình; giữ van đầu ra và ống hơi NLMT riêng. Van cấp không giảm áp nguồn hoặc chặn ngược qua đường nóng ra. |
| SIM-01 | Chỉ minh họa, không mô phỏng mức bồn/cạn nước. | Đã chốt; van cấp vào bồn chỉ đổi dòng cấp trên hình. |
| SIM-02 | Chính/bypass 34; cấp NLMT giảm 34 → 27, nóng xuống 27. | Vật tư đã đồng bộ. Chọn thử cỡ ống áp dụng riêng trục lạnh; khác 34 sẽ hiển thị chuyển cỡ. |
| SIM-03 | Chỉnh áp/lưu lượng dùng tên bơm tùy chỉnh. | Đã bỏ suy tên/công suất từ áp × lưu lượng. Giữ công nghệ và công suất preset; ghi rõ công suất preset. |
| SIM-04 | Kịch bản đặt lại van, lọc, sự cố; giữ thiết bị, hình học, vòi và bơm nóng tùy chọn. | Đã thực hiện; thông khí lạnh trở về chế độ van hút khí Ø27, ống hơi NLMT vẫn hở riêng. |
| SIM-05 | Bổ sung mô phỏng van thông khí theo chênh áp/cao độ, bơm và bypass. | Đã có mô hình cân bằng, bảng so sánh 6 trường hợp, đầu vào chỉnh được; xem mo-hinh-thuy-luc.md. |
| SIM-06 | Mô phỏng chuyển tiếp khi đóng/mở bơm: cột nước, túi khí, hút khí và tràn. | Đã thêm chu kỳ minh họa 4–4–4 giây; cần đo thời gian đóng/mở van, đường kính trong, cao độ và đường H–Q nếu muốn hiệu chỉnh thực tế. |
| SIM-07 | Minh họa lá van một chiều NLMT vào/ra, ống hơi lạnh và khóa đường nóng ra. | Đã thêm trạng thái mở/đóng theo dòng và van khóa nóng ra; cần đối chiếu chiều mũi tên, loại van và vị trí lắp thực tế trước thi công. |
| SIM-08 | Đóng van tổng chặn dòng về bồn chính, lá van mở xuôi dòng quanh bản lề phía trên. | v0.5.1 đã kiểm tra bằng Node. Hiển thị thực tế trên trình duyệt chờ BOSS kiểm tra. |
| UI-01 | Nhãn bypass, WC, nước nóng, rắc-co chồng nhau. | Đã tách vị trí, kiểm tra 5 kịch bản ở viewport 1440/390 px bằng Chrome headless. |

Thông tin còn thiếu để hiệu chỉnh kỹ thuật: nhãn/tài liệu hãng Awashi ASm-150 (cột áp, lưu lượng, đầu nối, nhiệt độ và công nghệ điều khiển), model bình NLMT, thông số phụ kiện và số đo hiện trường. Mặc định 2,0 bar / 2,1 m³/h là giả định kế thừa, không phải thông số hãng đã xác minh. Hồ sơ lắp van vẫn cần đối chiếu thiết bị nếu dùng thi công. Các mục này không chặn bản minh họa. Đã bỏ chữ “ĐẠT CHUẨN” trên giao diện.

Giả định thủy lực mới cần đối chiếu nếu hiệu chỉnh thực tế: khoảng cao miệng so với mặt nước/đỉnh bồn, áp mở và lòng van Ø27, đường kính trong ống, trạng thái khí ban đầu, cột áp bình NLMT tại đầu vào, đường H–Q bơm. Các giá trị mặc định ghi rõ trên giao diện và [tài liệu mô hình](mo-hinh-thuy-luc.md).
