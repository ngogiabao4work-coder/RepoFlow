# RepoFlow

RepoFlow giúp bạn học cách một dự án trên GitHub hoạt động. Chọn một tình huống, theo dõi dữ liệu qua từng bước trên sơ đồ, rồi mở đúng dòng mã trong VS Code khi muốn tìm hiểu sâu hơn.

Thư viện có sẵn **54 repo thuộc 8 lĩnh vực** và **7 bài học tương tác**. Bạn có thể học trên máy mà không cần đăng nhập GitHub hay cấu hình khóa API. Khi muốn tìm hiểu thêm một repo hoặc tính năng, hãy dùng mẫu yêu cầu có sẵn để nhờ Codex soạn bài.

![Trang Khám phá của RepoFlow với các bài học mẫu, danh mục theo lĩnh vực và bộ lọc thư viện repo](docs/images/repoflow-kham-pha.png)

## Bắt đầu từ câu hỏi bạn đang có

Sau khi mở RepoFlow, vào **Bài học** rồi chọn một ví dụ.

| Bạn muốn biết… | Chọn bài | Thử quan sát |
| --- | --- | --- |
| Vì sao đơn 500.000đ được ưu tiên? | [n8n](http://127.0.0.1:4318/#/lesson/n8n) | Đổi tổng tiền thành 320.000đ và xem nhánh IF thay đổi. |
| Máy chủ chọn đoạn xử lý nào khi nhận yêu cầu? | [Express](http://127.0.0.1:4318/#/lesson/express) | Theo dõi đường dẫn từ lúc nhận yêu cầu đến khi trả phản hồi. |
| Ứng dụng xử lý thế nào khi tìm hồ sơ không có trong hệ thống? | [Axios](http://127.0.0.1:4318/#/lesson/axios) | So sánh phản hồi 200 và 404. |

Các liên kết trong bảng mở bài học trên máy sau khi bạn khởi động RepoFlow theo hướng dẫn bên dưới.

## Cài đặt và mở lần đầu

Cài [Node.js kèm npm](https://nodejs.org/en/download) và [Git](https://git-scm.com/downloads). Hướng dẫn dưới đây đã được thử trên Windows với Node.js 26 và npm 11.

Mở **PowerShell** hoặc chọn **Terminal → New Terminal** trong VS Code. Tại thư mục bạn muốn lưu dự án, chạy lần lượt các lệnh sau.

```powershell
git clone https://github.com/ngogiabao4work-coder/RepoFlow.git
cd RepoFlow
npm.cmd ci
npm.cmd start
```

Khi thấy dòng `RepoFlow · http://127.0.0.1:4318`, giữ cửa sổ terminal mở và truy cập [RepoFlow trên máy của bạn](http://127.0.0.1:4318/). Trang **Khám phá** sẽ hiện các bài học và danh sách repo.

- **Mở lại trên Windows** bằng cách nhấp đúp [Mo RepoFlow.cmd](Mo%20RepoFlow.cmd) trong thư mục dự án. Tệp này khởi động máy chủ và mở trình duyệt.
- **Dừng máy chủ** bằng cách nhấn `Ctrl+C` trong cửa sổ đang chạy RepoFlow.
- **Trên macOS hoặc Linux**, thay `npm.cmd` bằng `npm` trong các lệnh trên. Mở đường dẫn trong trình duyệt sau khi chạy `npm start`.

### Cài thêm theo nhu cầu

| Bạn muốn làm gì? | Cần chuẩn bị |
| --- | --- |
| Mở đúng dòng mã của một bước | Cài [VS Code](https://code.visualstudio.com/download), mở terminal mới và kiểm tra bằng `code --version`. |
| Chạy ví dụ Flask và Requests | Cài [Python](https://www.python.org/downloads/) 3.10 trở lên kèm pip. Đảm bảo lệnh `python --version` hoạt động, rồi cài thư viện theo hướng dẫn bên dưới. |
| Thử workflow trong n8n | Dùng một môi trường n8n của bạn để nhập tệp mẫu. Bạn có thể thử phần mô phỏng ngay trong RepoFlow. |

Để chạy hai ví dụ Python bằng nút **Chạy thử**, mở một terminal khác trong thư mục `RepoFlow` và chạy lệnh sau. RepoFlow tìm các thư viện trong `.cache/python`.

```powershell
python -m pip install --target .cache/python -r requirements.txt
```

## Thử bài đầu tiên với n8n

Chọn **Bài học → Một workflow n8n chạy thế nào?** hoặc [mở thẳng bài n8n](http://127.0.0.1:4318/#/lesson/n8n) khi máy chủ đang chạy.

### Theo dõi một đơn sách qua 9 bước

Trong tình huống **Đúng ngưỡng**, chọn từng bước trên sơ đồ hoặc bấm **Bước tiếp**. Đơn DH-07 có tổng tiền 500.000đ, vừa đủ để đi qua nhánh `true` của nút IF. Ở bước 8, bạn sẽ thấy nút **Edit Fields** gắn nhãn **Ưu tiên** và thêm việc cần làm là **Xác nhận đơn ngay**.

![Sơ đồ 9 bước của bài n8n, bên trái là các bước xử lý, bên phải là dữ liệu đầu ra ở bước 8 và hai nhánh của nút IF](docs/images/n8n-so-do.png)

### Thử đổi số tiền và kiểu dữ liệu

Chọn **Mô phỏng đơn**. Giữ **Ngưỡng ưu tiên** ở `500000`, rồi thay đổi **Tổng tiền** và **Kiểu của tổng tiền** theo bảng dưới đây.

| Tổng tiền | Kiểu dữ liệu | Kết quả mong đợi |
| --- | --- | --- |
| `320000` | Số | **Thường** · Xử lý theo thứ tự |
| `500000` | Số | **Ưu tiên** · Xác nhận đơn ngay vì `500000 ≥ 500000` |
| `500000` | Văn bản | **Sai kiểu dữ liệu** · Dừng tại IF vì điều kiện so sánh yêu cầu một số |

![Mô phỏng đơn 320.000đ với ngưỡng 500.000đ. Nút IF trả về false, đơn được xếp vào nhóm Thường để xử lý theo thứ tự.](docs/images/n8n-mo-phong.png)

Quay lại sơ đồ và chọn **Sai kiểu dữ liệu**. Xem đầu vào của nút IF để hiểu vì sao lượt chạy dừng.

### Áp dụng vào công việc thực tế

Chọn **Ứng dụng thực tế** để xem cách nhắc hạn nộp bài, theo dõi bản phát hành GitHub, phân loại đơn hàng hoặc tổng hợp chi tiêu.

Để thử trong n8n, chọn **Tải workflow mẫu** trong bài học hoặc mở [tệp JSON mẫu](public/n8n-don-hang.json). Trong n8n, tạo workflow mới, nhập tệp JSON vừa tải và bấm **Execute workflow**. Đổi `tongTien` trong nút **Đơn mẫu** thành `320000`, chạy lại và xem **Output** của nút **Gắn nhãn thường**.

<details>
<summary>Mở mã nguồn bài n8n trong VS Code trên Windows</summary>

Kho mã nguồn n8n vượt giới hạn tải của RepoFlow. Bạn có thể bấm tên tệp kèm số dòng ở từng bước để đọc trên GitHub. Nếu muốn dùng VS Code, mở PowerShell tại thư mục `RepoFlow` và chạy đoạn lệnh dưới đây một lần. Lệnh tải 8 tệp mà bài học sử dụng, đúng phiên bản ghi trong [lessons/n8n.json](lessons/n8n.json).

```powershell
$lesson = Get-Content -Raw -Encoding UTF8 lessons/n8n.json | ConvertFrom-Json
$files = $lesson.steps.PSObject.Properties.Value.file | Sort-Object -Unique
$commit = $lesson.commit
foreach ($file in $files) {
    $dest = Join-Path ".cache/sources/n8n-io+n8n/$commit" $file
    New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null
    $url = "https://raw.githubusercontent.com/n8n-io/n8n/$commit/$file"
    Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $dest -ErrorAction Stop
}
```

Quay lại bài học, chọn một bước và bấm **Mở trong VS Code**. Nếu mạng bị ngắt khi đang tải, chạy lại cả đoạn lệnh.

</details>

## Khám phá và học từ repo khác

- **Tìm repo** — Nhấn `/` để đặt con trỏ vào ô tìm kiếm. Gõ từ khóa để lọc thư viện, nhấn Enter để tìm trên GitHub. Bạn cũng có thể chọn lĩnh vực, chủ đề hoặc lọc theo ngôn ngữ.
- **Chọn bài học** — Bật **Có bài học** và chọn **Học ngay**. Ngoài n8n, bạn có thể thử Express, Axios, Flask, Requests, Fuse.js và Zustand.
- **Đọc mã nguồn** — Bấm **Mở trong VS Code** ở bước đang xem hoặc biểu tượng `</>` cạnh tên bước. Ở lần mở đầu tiên, RepoFlow tải mã nguồn từ GitHub theo phiên bản của bài học. Riêng bài n8n, hãy xem hướng dẫn tải 8 tệp ở trên. Bấm tên tệp kèm số dòng để xem trực tiếp trên GitHub.
- **Học tiếp** — Bấm biểu tượng đánh dấu để lưu repo vào **Đã lưu**. Trình duyệt lưu dấu trang, lịch sử và tiến độ học. Hãy dùng lại cùng trình duyệt, hồ sơ và địa chỉ để tìm lại tiến độ.

## Thêm repo và nhờ Codex soạn bài

1. Chọn **Thêm repo**, dán đường dẫn của một repo công khai, chẳng hạn `https://github.com/lodash/lodash`, rồi chọn **Thêm vào thư viện**. RepoFlow lấy thông tin giới thiệu từ GitHub và lưu vào thư viện trên máy.
2. Trên trang của repo, tìm **Học sâu hơn với Codex** và bấm **Sao chép yêu cầu**. Mở thư mục `RepoFlow` trong Codex, dán yêu cầu và bổ sung điều bạn muốn học.
3. Sau khi Codex tạo bài trong thư mục [lessons](lessons/) và kiểm tra xong, tải lại trang **Bài học** để xem sơ đồ mới.

Ví dụ, bạn có thể bổ sung yêu cầu sau.

> Mình muốn hiểu cách Lodash nhóm danh sách đơn hàng theo trạng thái bằng `groupBy`. Hãy minh họa với ba đơn, cho mình xem kết quả và giải thích điều gì xảy ra khi một đơn thiếu trạng thái.

Nếu muốn tự viết bài, xem [hướng dẫn soạn bài](AGENTS.md) và [bài Express mẫu](lessons/express.json). Sau khi chuẩn bị 8 tệp n8n như trên, chạy `npm.cmd run check` để kiểm tra từng bước có trỏ đúng dòng mã nguồn hay không. Lần đầu chạy, lệnh này cần kết nối Internet để tải mã nguồn các bài còn lại.

## Khi gặp sự cố

| Hiện tượng | Cách xử lý |
| --- | --- |
| Terminal báo thiếu `package.json` | Chuyển vào thư mục `RepoFlow` chứa `package.json` trước khi chạy lệnh npm. |
| Trình duyệt báo không thể kết nối | Chạy `npm.cmd start` trong thư mục dự án và chờ địa chỉ hiện trong terminal. Nếu thấy `EADDRINUSE`, thử mở địa chỉ trước vì RepoFlow có thể đang chạy. |
| VS Code không mở | Chạy `code --version` trong terminal mới. Nếu máy chưa nhận lệnh, thêm thư mục `bin` của VS Code vào `PATH`, rồi mở lại terminal và khởi động lại RepoFlow. |
| Ví dụ Python báo lỗi | Kiểm tra `python --version` và chạy lại lệnh cài thư viện trong thư mục dự án. |
| GitHub giới hạn lượt truy cập | Mở các bài đã có trên máy và thử tìm repo mới sau. |
