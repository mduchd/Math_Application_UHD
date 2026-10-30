# Chuyển cơ sở dữ liệu sang Prisma Migrate

`20261029_baseline` ghi nhận cấu trúc đã tồn tại của dự án tại thời điểm tạo migration. Nó không được chạy lại trên cơ sở dữ liệu đang có dữ liệu. `20261030_auth_schema_alignment` bổ sung các cột xác thực còn thiếu; `20261030_game_progress` tạo bảng tiến độ trò chơi.

Trước khi áp dụng lên cơ sở dữ liệu đang sử dụng, sao lưu và đối chiếu schema thực tế với baseline. Thử luồng sau trên một nhánh riêng trước. Chỉ đánh dấu baseline đã áp dụng nếu schema hiện tại tương ứng; lệnh này không tạo các bảng thiếu:

```sh
npx prisma migrate resolve --applied 20261029_baseline --schema packages/database/prisma/schema.prisma
npm run migrate:deploy --workspace=packages/database
```

Với cơ sở dữ liệu trống, dùng `npm run migrate:deploy --workspace=packages/database` để chạy tất cả migration, không đánh dấu baseline trước. Migration dùng kết nối trực tiếp và có thể dừng nếu dữ liệu hiện có vi phạm ràng buộc duy nhất; không dùng `--accept-data-loss` để bỏ qua vấn đề.
