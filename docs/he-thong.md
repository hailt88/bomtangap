# Hệ thống và vật tư

> BOSS xác nhận ngày 17/12/2026: Awashi ASm-150, NLMT lấy nước trước bơm, ống hơi để hở; chính/bypass Ø34, cấp NLMT giảm Ø34 → Ø27, nước nóng xuống Ø27. Thông số hiệu năng bơm và phụ kiện trong hồ sơ chưa được đối chiếu nhãn máy.

## 1. Tổng quan mô hình hệ thống (Bản cập nhật mới nhất)

Hồ sơ và mô phỏng hiện theo dõi 6 cụm sau:
1. **Cụm bơm tăng áp & Nhánh Bypass (Đường vòng):** Đảm bảo cung cấp nước áp lực mạnh khi dùng bơm, đồng thời vẫn có nước tự chảy khi mất điện hoặc bảo trì bơm.
2. **Cụm cân bằng áp lực Tầng 1:** Sử dụng van khóa cơ tại nhánh Tầng 1 để tiết lưu/chỉnh bớt áp, tránh tình trạng Tầng 1 quá mạnh còn các tầng trên yếu do đặc thù của bơm điện tử (không phải biến tần thực thụ).
3. **Ống thông hơi NLMT:** Hiện trạng để hở, thuộc nhánh NLMT lấy nước trước bơm. Bản mô phỏng thể hiện riêng với trục lạnh sau bơm.
4. **Cụm van 1 chiều đường nước nóng ra NLMT:** Lắp ngay tại đầu ra (`ty 27 ren ngoài`) của bình NLMT để chống nước lạnh/nước áp lực cao chảy ngược vào bình, bảo vệ ruột bình và ổn định nhiệt độ nước cấp.

5. **Thông khí nhánh lạnh:** Giữ ống thông khí nhánh lạnh Ø34 cao hơn đỉnh bồn chính; đầu trên co ngang Ø34, giảm Ø34 → Ø27 ngay trước van một chiều Ø27 nằm ngang. Chiều van cho khí ngoài đi vào ống, chặn nước thoát ra. Đường thoát hơi riêng của bình NLMT vẫn để hở. Chưa chốt số đo khoảng cao thực tế.

6. **Van một chiều cấp NLMT Ø27:** Sau giảm Ø34 → Ø27, chiều từ nguồn trước bơm vào bình. Chặn nước bình ngược về nguồn; không có chức năng giảm áp cấp hoặc chặn ngược qua đường nóng ra. Đường ống cấp vào và đường nóng ra vẽ các đoạn ngang/dọc vuông góc. Xem [mô hình và giả định](mo-hinh-thuy-luc.md).

Trong mô phỏng v0.5.1, đóng van tổng dừng dòng nhánh cấp NLMT. Lá van đúng chiều đóng khi áp bình cao hơn áp nguồn. Đường nóng ra có van khóa Ø27 riêng, thao tác được trên sơ đồ và thanh nút nhanh. Lá van minh họa bản lề phía trên, đầu tự do nghiêng theo chiều dòng khi mở.

---

## 2. Danh mục thiết bị & phụ kiện cần thiết

### 2.1. Thiết bị chính
| STT | Thiết bị | Quy cách / Thông số chính | Vị trí & Vai trò |
| :-: | :--- | :--- | :--- |
| 1 | **Máy bơm tăng áp** | **Awashi ASm-150** (150W, bơm điện tử thông minh, *lưu ý: không phải bơm biến tần thực thụ*) | Đặt trên cụm đường cấp chính để tăng áp cho hệ thống nước gia đình |
| 2 | **Van 1 chiều lá lật đồng** (Đường nước nóng ra) | **MIHA DN20 (phi 27 - 3/4")**, chịu nhiệt tới **120°C**, PN16 | Lắp tại đầu ra nước nóng của bình NLMT |
| 3 | **Ống hơi NLMT** | Để hở theo hiện trạng BOSS xác nhận | Giữ riêng với thông khí nhánh lạnh |
| 4 | **Thông khí nhánh lạnh** | Ống/co ngang Ø34, giảm Ø34 → Ø27, van một chiều Ø27 nằm ngang | Đầu trên cao hơn đỉnh bồn chính; khí từ ngoài vào ống, chặn nước ra |
| 5 | **Van một chiều cấp NLMT** | Ø27 sau giảm 34/27, chiều nguồn → bình; loại/ngưỡng mở chưa xác minh | Mô hình có chế độ tốt, kẹt hở, lắp ngược, kẹt kín |

### 2.2. Phụ kiện cơ khí & vật tư lắp đặt (Cụm đường nước nóng ra)
| STT | Phụ kiện / Vật tư | Quy cách | Ghi chú |
| :-: | :--- | :--- | :--- |
| 1 | **Kép ren Inox 304** (2 đầu ren ngoài) | **DN20 (phi 27 - 3/4")**, chịu nhiệt 0–180°C, PN10–16 | Nối trung gian giữa van 1 chiều MIHA 27 và co 27 ren trong hiện có |
| 2 | **Co 27 ren trong** | Có sẵn tại hiện trường | Kết nối đường ống nước nóng đi xuống |
| 3 | **Rắc co (khớp nối sống) chịu nhiệt** | PPR phi 27 (dự phòng/khuyến nghị) | Dùng khi đường ống nước nóng cứng PPR không có rắc co sẵn và phải cắt ống |
| 4 | **Băng tan (cao su non)** | Loại tốt, chịu nhiệt (khuyến nghị **Tombo**) | Làm kín các khớp ren (quấn 12–15 vòng/đầu ren) |
| 5 | **Ron silicon chịu nhiệt** | Phi 27 chuyên dụng cho bình NLMT (dự phòng) | Thay thế nếu ron chân ty hoặc ron đầu ren bị chai/rách |

### 2.3. Dụng cụ thi công
* **02 mỏ lết** (hoặc kìm nước) để kẹp giữ ty và vặn ren đồng thời.
* **Thước đo** để kiểm tra độ nới ra thực tế trước khi cắt/nối.
* *(Nếu ống PPR cố định không có rắc co)*: Kéo cắt ống và máy hàn nhiệt PPR.

---

## 3. Luồng vận hành của hệ thống

1. **Chế độ chạy bơm bình thường:**
   * Nước cấp đi qua **máy bơm Awashi ASm-150** $\rightarrow$ tạo áp lực đẩy vào hệ thống đường ống cấp xuống các tầng.
   * Tại **Tầng 1**, điều chỉnh bớt **van khóa** để cân bằng áp lực với các tầng trên.
   * Trên **bình NLMT**:
     * **Đường nước nóng ra:** Nước nóng chảy ra qua `ty 27` $\rightarrow$ đẩy mở lá lật **van 1 chiều MIHA 27** (mũi tên hướng ra ngoài) $\rightarrow$ qua `kép Inox 304` $\rightarrow$ qua `co 27 ren trong` $\rightarrow$ đi xuống các vòi sử dụng. Khi có áp lực ngược từ dưới đẩy lên (ví dụ từ sen tắm/vòi nóng lạnh pha trộn), lá lật tự đóng lại ngăn nước lạnh tràn ngược vào bình.
     * **Đường ống hơi:** Để hở theo hiện trạng. Mô phỏng không áp dụng áp bơm lạnh lên nhánh thông hơi NLMT trước bơm.
2. **Chế độ Bypass (khi mất điện / bảo trì bơm):**
   * Đóng van cô lập cụm bơm, mở van đường vòng (**Bypass**) để nước tự chảy theo trọng lực xuống các tầng sinh hoạt tạm thời.

---
