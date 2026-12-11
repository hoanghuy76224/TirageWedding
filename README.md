# Tirage · Tiệm In Kỷ Niệm

Bản clone độc lập của mẫu Tirage tại https://thiepvowe.com/#mau-tirage theo yêu cầu của Huy. Giữ bố cục, artwork, nền len, hiệu ứng máy in ba lượt màu, lịch tương tác, đếm ngược, trò gỡ tơ hồng, cuộn phim, ghép ảnh, pha màu, thẻ tem, in ảnh bí mật, nhạc và hộp mừng cưới.

Ảnh Thu Thuỷ & Hoàng Vũ lấy từ repo hoanghuy76224/MauThiepHong theo xác nhận của Huy. Tên, gia đình, địa điểm, ngày cưới và câu chuyện giữ nguyên nội dung mẫu Tirage. Artwork và phần giao diện Tirage có nguồn từ Vowé; chưa xác lập giấy phép phân phối lại.

## Chạy

Website tĩnh, không cần build. Serve thư mục gốc bằng bất kỳ HTTP server nào. Điểm vào: index.html. Chỉnh nội dung và ảnh trong app.js. Link cá nhân hóa: ?to=Tên%20khách. Assets, ảnh và nhạc nằm trong repo; font tải từ Google Fonts.

## Phạm vi

Đây là bản clone mẫu. RSVP tái hiện thao tác hồi âm và in vé như trang mẫu, không gửi dữ liệu lên máy chủ. Thẻ tem lưu trong trình duyệt riêng của mỗi khách. QR trong hộp mừng cưới là QR mẫu, không chứa tài khoản khách thật. Không dùng chung Firestore của bất kỳ cặp đôi nào. Chưa triển khai Cloudflare Pages hoặc tên miền.

## Đã kiểm tra

Mobile 390 × 844 và 360 × 844: không tràn ngang; ảnh tải được. Hiệu ứng in ảnh mở thiệp, lịch nhận tem, mở và chuyển ảnh trong album, hai tab hộp lì xì, hồi âm và in vé hoạt động. Giao diện còn các game gốc, hỗ trợ bàn phím và prefers-reduced-motion.
