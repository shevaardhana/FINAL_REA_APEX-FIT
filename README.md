🛠️ Langkah Instalasi & Menjalankan Aplikasi
Ikuti panduan langkah-langkah di bawah ini untuk memastikan seluruh sistem berjalan dengan normal di lingkungan lokal Anda:

1. Masuk ke Direktori Proyek
Buka terminal (PowerShell / Command Prompt) di VS Code, lalu pastikan Anda berada di root folder proyek:

PowerShell
cd C:\\projects\\chatbot_kesehatan
2. Aktivasi Virtual Environment (.venv)
Aktifkan environment isolasi Python agar dependensi pustaka tidak bentrok dengan sistem global:

Windows (PowerShell):

PowerShell
.venv\\Scripts\\activate
Jika muncul error terkait "Execution Policy", jalankan perintah ini terlebih dahulu: Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process lalu ulangi skrip aktivasi.

Windows (CMD):

DOS
.venv\\Scripts\\activate.bat
Mac/Linux:

Bash
source .venv/bin/activate
3. Instalasi Dependensi Pustaka
Pasang seluruh pustaka Python yang dibutuhkan (termasuk FastAPI, Uvicorn, Jinja2, dan pustaka AI terkait) melalui file requirements.txt:

PowerShell
pip install -r requirements.txt
4. Menjalankan Server Backend FastAPI
Jankan Uvicorn menggunakan modul Python resmi untuk menghindari masalah unrecognized command path pada sistem operasi Windows:

PowerShell
python -m uvicorn app.main:app --reload
Aplikasi Anda akan berjalan secara lokal pada alamat: http://127.0.0.1:8000.

💡 Troubleshooting (Solusi Masalah Umum)
1. Pesan Error Uncaught TypeError: Cannot set properties of null pada Browser
Penyebab: File app.js lama Anda mencoba membaca elemen apiKeyInput yang sudah dihapus dari struktur index.html karena pemindahan API ke sisi server backend.

Solusi: Pastikan Anda telah membungkus pemanggilan properti tersebut dengan kondisi pengaman (if (apiKeyInput) { ... }) di dalam fungsi updateAPIStatus().

2. Perubahan Kode app.js Tidak Muncul di Browser
Penyebab: Browser melakukan caching terhadap file statis .js sehingga mengabaikan kode baru.

Solusi: Lakukan Hard Refresh dengan menekan tombol Ctrl + F5 (atau Ctrl + Shift + R) pada keyboard Anda, atau centang opsi "Disable cache" pada tab Network di Inspect Element (F12).

3. Server Crash dengan Error TypeError: unhashable type: 'dict'
Penyebab: Penulisan argumen pada fungsi TemplateResponse di file main.py tidak sesuai dengan standard versi FastAPI terbaru.

Solusi: Pastikan rute index mengembalikan nilai respons menggunakan format argumen eksplisit:

Python
return templates.TemplateResponse(request=request, name="index.html")
⚙️ Spesifikasi Teknologi
Backend: FastAPI, Uvicorn ASGI Server, Jinja2 Template Engine.

Frontend: Vanilla JavaScript (ES6+), CSS3 (Custom Variables, CSS Grid/Flexbox), HTML5.
"""