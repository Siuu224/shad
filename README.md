# shad

Cấu hình **Shadowrocket** và **Egern** đã được tối ưu, làm sạch và chuẩn hoá cho người dùng tại Việt Nam.

## Cấu trúc thư mục

```text
shad/
├── shadowrocket/
│   ├── shadowrocket.conf      # Cấu hình chính cho Shadowrocket
│   └── modules/               # Các module (.sgmodule)
├── egern/
│   └── egern.yaml             # Cấu hình chính cho Egern
├── scripts/                   # Các script JS đã làm sạch & sửa lỗi
└── tools/
    └── validate.py            # Kiểm tra cú pháp YAML/conf/JS/regex & bảo mật
```

## Liên kết import nhanh

- **Shadowrocket config**:
  `https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/shadowrocket.conf`
- **Egern config**:
  `https://raw.githubusercontent.com/Siuu224/shad/main/egern/egern.yaml`
- **Modules (Shadowrocket)**:
  - `shadowrocket/modules/Locket_ohb.sgmodule`
  - `shadowrocket/modules/BeautyPlus.sgmodule`
  - `shadowrocket/modules/Camera360.sgmodule` *(tải script từ nguồn GitLab bên thứ ba)*
  - `shadowrocket/modules/SODA.sgmodule` *(tải script từ nguồn GitHub bên thứ ba)*
  - `shadowrocket/modules/snow.sgmodule` *(tải script từ nguồn GitHub bên thứ ba)*
  - `shadowrocket/modules/itunes.sgmodule` *(tải script từ nguồn GitHub bên thứ ba)*

> Ghi chú: `scripts/PicArt.js` được giữ lại dưới dạng script độc lập (chưa có module `.sgmodule` kèm theo).

## Bảo mật (Quan trọng)

- Repo **không** chứa `ca-p12` hay `ca-passphrase`. Hãy tự tạo chứng chỉ CA riêng ngay trên **Shadowrocket** hoặc **Egern** trước khi bật `MITM`.
- `MITM` và `http_captures` đều được **tắt mặc định** trong cấu hình.
- Các module `Camera360`, `SODA`, `SNOW`, `iTunes` và module tuỳ chọn `YouTube.Enhance.sgmodule` (đang tắt mặc định trong `egern.yaml`) tải script từ nguồn bên thứ ba — hãy cân nhắc trước khi bật.

## Kiểm tra cấu hình cục bộ

```bash
python3 tools/validate.py
```

Yêu cầu: `python3`, `ruby` (có sẵn trên macOS để parse YAML), `node` (kiểm tra cú pháp JS).
