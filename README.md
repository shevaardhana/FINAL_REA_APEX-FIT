# APEX.AI — Sleep Specialist Chatbot Engine

APEX.AI adalah aplikasi asisten kesehatan berbasis web premium yang mensimulasikan interaksi langsung dengan dokter spesialis tidur (**Somnologist // Dr. Julian Vance**). Aplikasi ini dibangun menggunakan arsitektur modern yang memisahkan antara frontend interaktif (*Client-side Engine*) dan backend pemrosesan berbasis AI (*Server-side Engine*).

## 🚀 Fitur Utama

- **Live Backend AI Chat**: Integrasi penuh menggunakan FastAPI untuk memproses pesan pengguna dan mengembalikan respons cerdas dari modul AI secara dinamis.
- **Advanced Markdown Parser**: Parser kustom pada frontend yang secara otomatis merapikan format teks tebal (`**text**`) dan memisahkan daftar poin peluru berjejer (`* **` atau `* `) menjadi baris baru (`• `) yang terstruktur dan estetik.
- **Preset Channels Simulation**: Menyediakan skenario simulasi bawaan (*form-check*, *diet-plan*, *hiit-burn*) untuk memudahkan pengujian komponen UI.
- **Interactive Status UI**: Status indikator *latency* yang memberikan informasi *real-time* mengenai kecepatan respons server backend.

---

## 📁 Struktur Proyek

```text
chatbot_kesehatan/
│
├── app/
│   ├── __init__.py
│   ├── main.py             # Server FastAPI (Routes & Pengaturan Jinja2)
│   ├── ai_services.py      # Modul Integrasi Kecerdasan Buatan (AI Engine)
│   │
│   ├── static/             # Asset Statis Frontend
│   │   ├── app.js          # Core Javascript Engine & Markdown Parser
│   │   └── style.css       # Desain Antarmuka (Premium Dark UI)
│   │
│   └── templates/          # Dokumen HTML (Jinja2 Templates)
│       └── index.html      # Struktur Tampilan Chat Console
│
├── .venv/                  # Python Virtual Environment
├── .env                    # Konfigurasi Environment Variables (API Keys)
└── requirements.txt        # Daftar Dependensi Pustaka Python