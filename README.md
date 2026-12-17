# DỰ ÁN: MÔ PHỎNG HỆ THỐNG BƠM TĂNG ÁP & ĐƯỜNG ỐNG

> **Phiên bản:** Bản cập nhật gần nhất  
> **Mục tiêu:** Tối ưu hóa áp lực cấp nước sinh hoạt cho gia đình, kết hợp an toàn giữa máy bơm tăng áp điện tử và bình nước nóng năng lượng mặt trời (NLMT), đảm bảo chống trào ngược và dễ bảo trì.

---

## 1. Tổng quan mô hình hệ thống (Bản cập nhật mới nhất)

Hệ thống được thiết kế gồm 4 cụm chính phối hợp chặt chẽ với nhau:
1. **Cụm bơm tăng áp & Nhánh Bypass (Đường vòng):** Đảm bảo cung cấp nước áp lực mạnh khi dùng bơm, đồng thời vẫn có nước tự chảy khi mất điện hoặc bảo trì bơm.
2. **Cụm cân bằng áp lực Tầng 1:** Sử dụng van khóa cơ tại nhánh Tầng 1 để tiết lưu/chỉnh bớt áp, tránh tình trạng Tầng 1 quá mạnh còn các tầng trên yếu do đặc thù của bơm điện tử (không phải biến tần thực thụ).
3. **Cụm ống thông hơi (Ống hơi) NLMT:** Có gắn van 1 chiều lá lật chịu nhiệt để ngăn hiện tượng trào nước nóng qua ống hơi khi áp lực bơm tăng cao hoặc khi bơm đẩy nước lạnh qua bình NLMT, nhưng vẫn đảm bảo thoát khí/cân bằng áp suất an toàn cho bình.
4. **Cụm van 1 chiều đường nước nóng ra NLMT:** Lắp ngay tại đầu ra (`ty 27 ren ngoài`) của bình NLMT để chống nước lạnh/nước áp lực cao chảy ngược vào bình, bảo vệ ruột bình và ổn định nhiệt độ nước cấp.

---

## 2. Danh mục thiết bị & phụ kiện cần thiết

### 2.1. Thiết bị chính
| STT | Thiết bị | Quy cách / Thông số chính | Vị trí & Vai trò |
| :-: | :--- | :--- | :--- |
| 1 | **Máy bơm tăng áp** | **Awashi ASm-150** (150W, bơm điện tử thông minh, *lưu ý: không phải bơm biến tần thực thụ*) | Đặt trên cụm đường cấp chính để tăng áp cho hệ thống nước gia đình |
| 2 | **Van 1 chiều lá lật đồng** (Đường nước nóng ra) | **MIHA DN20 (phi 27 - 3/4")**, chịu nhiệt tới **120°C**, PN16 | Lắp tại đầu ra nước nóng của bình NLMT |
| 3 | **Van 1 chiều lá lật đồng** (Ống hơi NLMT) | **MIHA DN20 (phi 27 - 3/4")**, chịu nhiệt tới **120°C**, PN16 | Lắp trên ống thông hơi của bình NLMT |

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
     * **Đường ống hơi:** **Van 1 chiều MIHA 27** đảm bảo giữ nước trong bình không bị đẩy trào lên khi bơm hoạt động.
2. **Chế độ Bypass (khi mất điện / bảo trì bơm):**
   * Đóng van cô lập cụm bơm, mở van đường vòng (**Bypass**) để nước tự chảy theo trọng lực xuống các tầng sinh hoạt tạm thời.

---

## 4. Chi tiết kỹ thuật chèn thêm van 1 chiều vào đầu ra bình NLMT

### 4.1. Sơ đồ lắp ghép tuyến tính
```text
[Bình NLMT] === [Ty 27 ren ngoài] ---> [Van 1 chiều lá lật MIHA 27] ---> [Kép Inox 304 DN20] ---> [Co 27 ren trong]
                                              (Nắp hướng lên trên)                                         |
                                                                                                           v
                                                                                               [Đường nước nóng xuống]
```

### 4.2. Tính toán độ nới ra của co 27 so với vị trí ban đầu
* **Chiều dài thân van MIHA DN20 ($L$):** $51.5\text{ mm}$ ($5.15\text{ cm}$)
* **Chiều dài tổng kép ren Inox 304 DN20 (loại chuẩn):** $44 - 45\text{ mm}$ ($4.4 - 4.5\text{ cm}$)
* **Tổng chiều dài thô 2 phụ kiện:** $95.5 - 96.5\text{ mm}$
* **Trừ hao 2 đoạn ren mới vặn chồng vào nhau:** $24 - 30\text{ mm}$ (mỗi đầu ngập $12 - 15\text{ mm}$)
* **Độ nới ra thực tế của co 27:** **$65.5 - 72.5\text{ mm}$ ($\approx 6.5 - 7.3\text{ cm}$)**
* **Dự trù thực tế khi quấn băng tan dày:** Cần khoảng trống/độ dịch chuyển tối thiểu **$7.5 - 8\text{ cm}$**.

### 4.3. Phương án xử lý cơ khí khi tháo/lắp co 27
* **Có sẵn rắc co dưới co 27:** Tháo lỏng rắc co để `co 27` xoay tự do mà không cần đụng tới ty bình NLMT.
* **Ống cứng PPR cố định, không có rắc co (Khuyến nghị):** Cắt ngang đoạn ống nước nóng ngay dưới `co 27`, tháo `co 27`, lắp hoàn chỉnh cụm `van MIHA 27 + kép Inox 304 + co 27`, sau đó nối lại ống bằng **rắc co chịu nhiệt PPR 27** để tiện bảo trì về sau.
* **Ống mềm/có độ rơ lớn + ty cắm ron silicon:** Chỉ kéo lùi cụm `ty + co` khi có khoảng rơ 10–15 cm và chắc chắn là ty cắm; không rút/xoay mạnh nếu là ty hàn liền.

---

## 5. Các lưu ý quan trọng về thiết bị & thi công

### 5.1. Lưu ý về thiết bị và phụ kiện
* **Bơm Awashi ASm-150:** Là bơm điện tử thông minh, không phải biến tần thực thụ. Cần kết hợp van khóa tiết lưu tại Tầng 1 để giảm hiện tượng áp lực chênh lệch quá lớn giữa các tầng.
* **Van 1 chiều MIHA 27:** Bắt buộc lắp **đúng chiều mũi tên hướng nước ra** và **nắp lục giác hướng thẳng lên trên** để lá lật bằng đồng đóng/mở đúng trọng lực.
* **Kép nối Inox 304:** Tuyệt đối **không dùng kép nhựa PVC thường** cho đường nước nóng NLMT. Khi vặn ren Inox vào ren đồng (van MIHA) hoặc ren trong PPR lõi đồng (co 27), chỉ siết vừa chặt tay vì Inox cứng hơn, tránh ghì mạnh làm nứt ren đồng.
* **Cấu trúc ron trên cụm ty bình NLMT:** Thường có **1 ron silicon chịu nhiệt** ở chân ty xuyên thành bình (nếu là ty cắm) và có thể có **1 ron phẳng** trong lòng co 27. Khi thay ron mới bắt buộc mua loại **ron silicon chịu nhiệt phi 27** (không dùng ron cao su đen thường).

### 5.2. Lưu ý an toàn khi thi công tại nhà
1. **Chống bỏng:** Khóa van cấp nước lạnh vào bình NLMT trước khi làm. Nên thi công vào **sáng sớm** khi nước trong bình còn nguội hoặc ấm nhẹ.
2. **Bảo vệ ty bình NLMT:** Luôn dùng **2 mỏ lết** — 1 cái kẹp giữ cố định thân `ty 27`, 1 cái vặn phụ kiện. Tuyệt đối không dùng 1 mỏ lết vặn trực tiếp vì lực xoắn sẽ làm rách ron silicon hoặc nứt mối hàn ruột bình.
3. **Bôi trơn ron silicon (nếu tháo ty):** Chỉ dùng **nước sạch hoặc nước xà phòng pha loãng**. Tuyệt đối **không dùng dầu máy hoặc mỡ bò** vì sẽ làm silicon nhanh trương nở, lão hóa và rỉ nước.
4. **Kiểm tra kín nước:** Sau khi lắp xong, mở lại van cấp nước lạnh vào bình, đợi nước đầy và kiểm tra kỹ tất cả các mối ren băng tan xem có bị rỉ giọt hay không trước khi đưa vào sử dụng chính thức.