# Quỹ Nhóm - Backend API (NestJS)

Hệ thống Backend cho ứng dụng **Quỹ Nhóm** — ghi nhận các khoản chi chung của nhóm (ăn uống, di chuyển, học tập, khác) và theo dõi trạng thái đã hoàn tiền (`settled`).

## Công nghệ sử dụng

- **Framework**: NestJS v12 (TypeScript, ESM)
- **Lưu trữ**: In-memory (mảng trong bộ nhớ RAM của server, dữ liệu sẽ mất khi khởi động lại server)
- **Kiểm thử**: Vitest (`npm test`) & Script chấm tự động (`node test/cham-api.mjs`)
- **Cấu hình mạng**:
  - Server chạy tại `http://localhost:3000` (hoặc `process.env.PORT`)
  - CORS chỉ cho phép origin `http://localhost:5173`

## Cấu trúc dữ liệu `Expense`

```json
{
  "id": 1,
  "title": "Ăn trưa thứ Hai",
  "amount": 45000,
  "category": "food",
  "paidBy": "An",
  "note": "Bún bò Huế",
  "settled": false
}
```

| Trường | Kiểu | Quy tắc |
| :--- | :--- | :--- |
| `id` | `number` (số nguyên) | Backend tự sinh, tăng dần từ `1` |
| `title` | `string` | Bắt buộc, không rỗng sau khi trim, tối đa 100 ký tự, không trùng (không phân biệt hoa thường) |
| `amount` | `number` (số nguyên) | Bắt buộc, `>= 1` (đơn vị VND), không chấp nhận dạng chuỗi |
| `category` | `string` | Bắt buộc, chỉ nhận: `food`, `transport`, `study`, `other` |
| `paidBy` | `string` | Bắt buộc, không rỗng sau khi trim |
| `note` | `string` | Tuỳ chọn (optional), có thể để trống (mặc định `""` khi tạo nếu không gửi) |
| `settled` | `boolean` | Mặc định `false` khi tạo mới, chỉ cập nhật qua `PATCH` |

## API Endpoints

| Method | Đường dẫn | Mô tả | Status thành công |
| :--- | :--- | :--- | :--- |
| `GET` | `/expenses` | Lấy danh sách khoản chi (hỗ trợ lọc `?category=food`) | `200 OK` |
| `GET` | `/expenses/summary` | Thống kê `count`, `total`, `unsettled`, `byCategory` | `200 OK` |
| `GET` | `/expenses/:id` | Lấy chi tiết 1 khoản chi theo `id` | `200 OK` |
| `POST` | `/expenses` | Tạo khoản chi mới (`title`, `amount`, `category`, `paidBy`, `note?`) | `201 Created` |
| `PATCH` | `/expenses/:id` | Cập nhật một phần `{ title, amount, category, paidBy, note, settled }` | `200 OK` |
| `DELETE` | `/expenses/:id` | Xoá khoản chi theo `id` | `204 No Content` |

### Định dạng lỗi chuẩn

Mọi lỗi từ client hoặc hệ thống đều trả về dạng:

```json
{
  "statusCode": 400,
  "message": ["title không được trống"],
  "error": "Bad Request"
}
```

- `400 Bad Request`: Dữ liệu không hợp lệ hoặc `:id` không phải số nguyên dương.
- `404 Not Found`: Không tìm thấy khoản chi với `id` tương ứng.
- `409 Conflict`: `title` bị trùng với khoản chi khác (không phân biệt hoa thường).

## Hướng dẫn chạy & kiểm thử

```bash
# Cài đặt dependencies
npm install

# Chạy server ở chế độ dev (http://localhost:3000)
npm run start:dev

# Chạy unit tests
npm test

# Chạy lint và build
npm run lint
npm run build

# Chạy script chấm API tự động (khi server đang chạy ở localhost:3000)
node test/cham-api.mjs
```
