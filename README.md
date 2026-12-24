# shad

Cấu hình **Shadowrocket** và **Egern** tối ưu, sạch và an toàn cho người dùng Việt Nam.

## Link import

### Cấu hình chính

| Ứng dụng | Link copy/import |
| --- | --- |
| **Shadowrocket** | `https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/shadowrocket.conf` |
| **Egern** | `https://raw.githubusercontent.com/Siuu224/shad/main/egern/egern.yaml` |

### Modules (Shadowrocket)

| Module | Link copy/import | Nguồn script |
| --- | --- | --- |
| **Locket Gold** | `https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/modules/Locket_ohb.sgmodule` | Nội bộ repo |
| **BeautyPlus** | `https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/modules/BeautyPlus.sgmodule` | Nội bộ repo |
| **Camera360** | `https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/modules/Camera360.sgmodule` | Bên thứ ba (GitLab) |
| **SODA** | `https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/modules/SODA.sgmodule` | Bên thứ ba (GitHub) |
| **SNOW** | `https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/modules/snow.sgmodule` | Bên thứ ba (GitHub) |
| **iTunes** | `https://raw.githubusercontent.com/Siuu224/shad/main/shadowrocket/modules/itunes.sgmodule` | Bên thứ ba (GitHub) |

> `scripts/PicArt.js` là script độc lập (chưa có module kèm theo).

## Cách dùng nhanh

1. Copy link cấu hình chính phía trên → dán vào **Shadowrocket** hoặc **Egern** để import.
2. Thêm node/subscription proxy của bạn vào app (file cấu hình không chứa sẵn node).
3. Nếu dùng module cần giải mã HTTPS: tự tạo và tin cậy chứng chỉ CA riêng trong app rồi mới bật `MITM`.

## Lưu ý bảo mật

- Repo **không** chứa `ca-p12` hay `ca-passphrase`.
- `MITM` và `http_captures` đều **tắt mặc định**.
- Các module ghi chú **Bên thứ ba** tải script từ repo ngoài — cân nhắc trước khi bật.

## Cấu trúc thư mục

```text
shad/
├── shadowrocket/
│   ├── shadowrocket.conf
│   └── modules/
├── egern/
│   └── egern.yaml
├── scripts/
└── tools/
    └── validate.py
```

## Kiểm tra cục bộ

```bash
python3 tools/validate.py
```

Yêu cầu: `python3`, `ruby` (có sẵn trên macOS), `node`.
