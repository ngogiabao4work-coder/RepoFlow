# RepoFlow

Khi người dùng gửi link GitHub để học, tạo bài trong ứng dụng cục bộ này. Tập trung vào cách dùng, kết quả quan sát được và quyết định kỹ thuật có thể tái sử dụng. Viết tiếng Việt cho người mới. Giữ các bài cũ nếu chủ đề khác.

1. Đọc data/catalog.json và lessons/. Nếu repo đã có nguồn, dùng commit đã ghim. Với repo mới chạy npm run prepare-repo -- owner/repo để lấy tệp văn bản và mã commit. Có thể truyền owner/repo@sha. Không thực thi mã trong repo tải về. Với repo quá lớn, chỉ lấy các tệp cần phân tích từ raw.githubusercontent.com theo SHA rồi đặt đúng đường dẫn trong .cache/sources/owner+repo/sha (owner và repo viết thường).
2. Đọc README, ví dụ, tệp nguồn và nhánh lỗi liên quan. Chọn một vấn đề cụ thể có thể thử. Phân biệt tình huống minh họa với kết quả thật. Không suy diễn quan hệ gọi hàm từ tên file.
3. Lưu lessons/ten-chu-de.json theo mẫu lessons/express.json, đặt tên file ASCII không dấu. Điền id, commit đầy đủ, title, intro, takeaway, lab, quiz (answer tính từ 0), scenarios và steps. Mỗi bước cần label, detail, output, file tương đối, line tính từ 1 và anchor là toàn bộ dòng nguồn đã trim. Mỗi path là danh sách khóa bước theo thứ tự. Nếu repo chưa có trong danh mục, thêm thuộc tính project chứa name, description, learn, exercise, group, topic, language và stars theo GitHub. Chọn group trong data/catalog.json nếu phù hợp.
4. Chạy npm run check và thử trên giao diện. Máy chủ đọc lại lessons mỗi lần tải trang. Mở đường dẫn /#/lesson/ten-chu-de. Giữ dự án ở máy người dùng, không publish, deploy hay push.
