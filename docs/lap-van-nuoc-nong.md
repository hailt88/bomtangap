# Lắp van đường nước nóng

> Nội dung kỹ thuật kế thừa, chưa được xác minh theo tài liệu nhà sản xuất và hiện trường.

[Sơ đồ SVG](../assets/diagrams/lap-van-1chieu-nuoc-nong-ra.svg) · [Ảnh PNG](../assets/diagrams/lap-van-1chieu-nuoc-nong-ra.png)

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
