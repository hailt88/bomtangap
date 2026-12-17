# Mô hình thủy lực minh họa v0.4.0

Phép tính cân bằng nằm trong `assets/js/hydraulics.js`, được `model.js` gọi sau phép tính nhánh lạnh cũ. Không dùng hệ số giảm lưu lượng cố định chỉ vì van hơi đóng. Trạng thái tĩnh vẫn là mô hình cân bằng; phần chuyển tiếp minh họa theo thời gian được mô tả ở mục riêng bên dưới và không mô phỏng mức nước/cạn của bồn chính.

## Mốc và giả định

- Dùng mốc cao độ chung xấp xỉ tại nút cấp lạnh/vòi của bản cũ; `tankHeightM` là cột áp nguồn so với mốc đó. Chưa tách cao độ thực tế từng T/Y/vòi.
- Miệng hơi cao hơn mặt nước nguồn ban đầu 0,5 m, có thanh chỉnh 0,1–5 m. Bố trí bản vẽ vẫn cao hơn đỉnh bồn chính; chưa đo khoảng mặt nước–đỉnh bồn. Giá trị thanh chỉnh là giả định tính toán, không xác nhận khoảng cách lắp đặt.
- Lòng ống đứng giả định 26 mm, lòng miệng Ø27 giả định 20 mm. Ø34/Ø27 là cỡ danh nghĩa trên sơ đồ, không đồng nhất với đường kính trong.
- Chênh áp mở van hút khí giả định 0,005 bar; có thể chỉnh. Không lấy đây làm đặc tính van MIHA hoặc van cụ thể.
- Ban đầu cột nước trong ống hơi bằng cột áp tĩnh nguồn; phần phía trên chứa khí ở áp suất khí quyển 1,01325 bar. Mỗi lần tính bắt đầu lại từ điều kiện này, không tích lũy lịch sử thao tác.
- Cột áp phía bình NLMT tại đầu vào mặc định 3,2 m; có thể chỉnh độc lập. Van cấp NLMT có ngưỡng mở giả định 0,01 bar, lòng 20 mm, hệ số lưu lượng 0,62. Van kẹt hở/tháo van dùng ngưỡng 0.

## Cột nước và túi khí lạnh

Dùng áp suất tương đối khí quyển (bar):

```text
H_miệng = H_nguồn + ΔH
P_nút = P_khí + 0,0981 × h_nước
V_khí = A_ống × (H_miệng − h_nước)
(P_khí + 1,01325) × V_khí = 1,01325 × V_khí_ban_đầu
```

Khóa kín: giải cân bằng cột nước và Boyle để tìm mức nước/áp khí. Van hút khí: trước hết giải trạng thái kín; chỉ nạp thêm khí nếu áp khí thấp hơn âm ngưỡng mở. Lượng khí báo là lít tương đương khí quyển cần nạp để tới cân bằng, **không phải L/phút liên tục**. Ở cân bằng cuối, van có thể vừa chạm ngưỡng rồi đóng; hoạt ảnh biểu diễn sự nạp khí trong chuyển tiếp đến cân bằng.

Điều kiện van hút khí tham khảo nguyên lý [BERMAD ARV](https://www.bermad.com/product/arv/): nhận khí khi áp âm, đóng khi áp dương. Nguồn này giải thích nguyên lý, không chứng minh van một chiều Ø27 được chọn có cùng đặc tính với thiết bị chuyên dụng đó.

Miệng để hở: áp khí bằng khí quyển; mực nước đứng ở `P_nút / 0,0981`, bị giới hạn bởi miệng ống. Chỉ tràn khi cột áp vượt cao độ miệng. Quan hệ áp–cao độ theo [phương trình thủy tĩnh, University of Texas](https://farside.ph.utexas.edu/teaching/336L/Fluidhtml/node25.html).

```text
Q_tràn = 0,62 × A_miệng × √(2g × max(P_nút/0,0981 − H_miệng, 0))
```

Đây là xấp xỉ lỗ thoát, chưa tính ma sát dọc nhánh hơi/co/van. Khi tràn, giải lại áp nút với tổng nhu cầu vòi + tràn. Nguồn bơm dùng đường gần đúng neo ở điểm hoạt động cũ, độ dốc relay/inverter 0,38/Qmax hoặc 0,12/Qmax; tổng lưu lượng tối đa giới hạn Qmax. Đây là lựa chọn minh họa, chưa phải đường H–Q Awashi đo được. Tràn cũng là nhu cầu nước nên có thể làm bơm đang chờ phải chạy.

Van tốt và miệng khóa kín có thể cho **cùng áp vòi ở cân bằng**: nhánh hơi là nhánh cụt, không có dòng nước thoát liên tục. Khác biệt nằm ở mức nước/áp khí và lượng khí nạp khi cân bằng. Không tự gán “khóa hơi làm giảm X% nước”. Bypass từ bồn thông khí bình thường không mặc nhiên cần hút khí liên tục.

## Mô phỏng chuyển tiếp khi đóng/mở bơm

Nút **Chạy chu kỳ BẬT → TẮT → BẬT** trong trang mô phỏng gọi `createColdVentTransient()` và `stepColdVentTransient()` ở `assets/js/hydraulics.js`. Chu kỳ gồm ba pha, mỗi pha 4 giây:

1. Bơm bật: áp tại nút tăng, cột nước dâng trong ống hơi; khí bị nén và van hút khí đóng.
2. Bypass tự chảy: bơm tắt, áp nút giảm; cột nước hạ, túi khí giãn. Với `check_air`, van Ø27 nạp phần khí tương đương khi áp âm vượt ngưỡng.
3. Bơm bật lại: cột nước và áp khí tiến dần về trạng thái bơm.

Đây là mô phỏng minh họa dạng đáp ứng bậc một (hằng số thời gian khoảng 0,55 giây khi bơm và 0,95 giây khi bypass), không phải mô hình va đập nước, lưu lượng khí thực hay số đo hiện trường. Mỗi lần chạy bắt đầu từ cột nước bằng `tankHeightM`; không lưu lịch sử giữa các lần chạy. Miệng hở vẫn tính khả năng tràn, còn van khóa kín không được phép tự hút khí.

## Van một chiều cấp NLMT Ø27

Chiều đúng: **nguồn trước bơm → van khóa cấp → giảm 34/27 → van một chiều → bình NLMT**. Ống hơi bình nóng vẫn hở riêng. Van một chiều đầu ra nóng vẫn riêng trên đường ra.

Tính `ΔP = P_nguồn_trước_van − P_bình_tại_đầu_vào` và lưu lượng tức thời qua lỗ thoát theo căn bậc hai độ chênh áp sau ngưỡng mở:

| Chế độ | Chiều nguồn → bình | Chiều bình → nguồn |
| --- | --- | --- |
| Đúng chiều | Mở khi đủ chênh áp | Chặn |
| Kẹt hở / tháo van | Cho qua theo chênh áp | Cho qua theo chênh áp |
| Lắp ngược | Chặn | Cho qua khi đủ chênh áp |
| Kẹt kín hoặc van khóa cấp đóng | Chặn | Chặn |

Áp nguồn ở nhánh này lấy trước bơm, nên đổi áp bơm lạnh không tự làm tăng áp đầu cấp NLMT. Van cấp **không giảm áp nước đi vào bình và không chặn dòng ngược đi vào bình qua đầu ra nóng**; việc đó thuộc đường ra nóng. Xem nguyên lý [van chống dòng ngược Watts](https://www.watts.com/products/plumbing-flow-control-solutions/backflow-preventers/dual-checksdual-checks-with-atmospheric-vent/7c) và chức năng riêng của [van giảm áp Watts](https://www.watts.com/products/plumbing-flow-control-solutions/automatic-control-valves/commercial-markets/pressure-reduction-control/lfm115-58).

Hai bồn được coi là nguồn cột áp không đổi. Q đầu cấp NLMT là lưu lượng tức thời lý tưởng giữa hai nguồn, không phải mô phỏng quá trình đầy/cạn. Chưa ghép tổn thất lọc/nguồn do nhu cầu NLMT vào mô hình lạnh. Khóa van tổng giả định đoạn phía sau đã mất áp; van cấp tốt chặn bình xả ngược vào đoạn đó, không có dòng qua chính van tổng đã khóa. Nước nóng dự trữ vẫn có thể cấp khi khóa đầu vào; không tự tắt nước nóng chỉ vì khóa nguồn vào.

Trên giao diện, lá van cấp NLMT mở khi `solarInletForward` hoặc `solarInletReverse` đang có dòng theo chế độ thử; lá van hơi lạnh mở khi `ventCheckOpen`; lá van nóng mở khi `hotOutCheckOpen`. `vHotOut` là van khóa độc lập trên đường nóng ra, dùng để minh họa thao tác cô lập bình mà không xóa cột áp dự trữ.

## Kiểm tra với mặc định

Hai vòi sen/lavabo đang mở, H nguồn 3,5 m, ΔH 0,5 m:

| Nguồn | Miệng lạnh | Áp lạnh tại vòi (bar) | Q lạnh (L/phút) | Q tràn (L/phút) |
| --- | --- | ---: | ---: | ---: |
| Bơm | Van hút khí | 2,04 | 23,5 | 0 |
| Bơm | Khóa kín | 2,04 | 23,5 | 0 |
| Bơm | Hở | 0,39 | 10,5 | 24,5 |
| Bypass | Van hút khí | 0,31 | 11,5 | 0 |
| Bypass | Khóa kín | 0,31 | 11,5 | 0 |
| Bypass | Hở | 0,31 | 11,5 | 0 |

Các số là kết quả giả định của mô hình, không phải số đo hệ thống. `node --test` kiểm tra cân bằng Boyle/cột nước, điều kiện mở, tràn và giới hạn tổng Q, bơm chạy do tràn, cô lập nguồn, chiều van NLMT và ma trận điều kiện. Kiểm tra Chrome bổ sung thao tác đầu vào, bảng so sánh và đường ống vuông góc.
