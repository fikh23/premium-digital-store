from pathlib import Path
import getpass
import secrets
from pwdlib import PasswordHash

env_path = Path(".env")

if not env_path.exists():
    raise SystemExit("File .env tidak ditemukan.")

content = env_path.read_text()
keys = ("ADMIN_USERNAME", "ADMIN_PASSWORD_HASH", "ADMIN_SESSION_SECRET")

if any(
    line.split("=", 1)[0].strip() in keys
    for line in content.splitlines()
    if "=" in line
):
    raise SystemExit("Konfigurasi admin sudah ada. Tidak ada perubahan.")

username = input("Buat username admin: ").strip()
if not username or len(username) > 80 or any(c.isspace() for c in username):
    raise SystemExit("Username tidak valid.")

password = getpass.getpass("Buat password baru (minimal 14 karakter): ")
confirm = getpass.getpass("Ulangi password: ")

if password != confirm:
    raise SystemExit("Password tidak sama.")
if len(password) < 14:
    raise SystemExit("Password minimal 14 karakter.")

password_hash = PasswordHash.recommended().hash(password)
session_secret = secrets.token_urlsafe(48)

with env_path.open("a") as f:
    f.write(
        "\n# Konfigurasi autentikasi admin\n"
        f"ADMIN_USERNAME={username}\n"
        f"ADMIN_PASSWORD_HASH={password_hash}\n"
        f"ADMIN_SESSION_SECRET={session_secret}\n"
    )

env_path.chmod(0o600)
print("Konfigurasi admin berhasil disimpan.")
