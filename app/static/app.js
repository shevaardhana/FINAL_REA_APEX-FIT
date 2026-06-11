/* ==========================================================================
   APEX.FIT - INTERACTIVE ENGINE (app.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. MOBILE NAVIGATION TOGGLE ---
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when links are clicked
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // UI helper: Check active key status and style status indicator
    function updateAPIStatus() {
        const key = localStorage.getItem('gemini_api_key');
        if (key && key.trim() !== '') {
            apiStatusPing.textContent = "LIVE GEMINI AI";
            apiStatusPing.classList.add('api-status-live');
            apiKeyInput.value = key;
        } else {
            apiStatusPing.textContent = "SIMULATED AI";
            apiStatusPing.classList.remove('api-status-live');
            apiKeyInput.value = '';
        }
    }

    // --- 3. INTERACTIVE CHAT SIMULATOR ENGINE ---
    const chatArea = document.getElementById('chatArea');
    const chatForm = document.getElementById('chatForm');
    const userInput = document.getElementById('userInput');
    const presetBtns = document.querySelectorAll('.btn-preset');

    // Preset Data Store (Fallbacks & Interactive Preload Scenarios)
    const presets = {
        'form-check': {
            userText: "Squat form check. My lower back feels a bit sore after heavy sets.",
            latency: 1800,
            aiResponse: `
                <div class="msg-meta warning-text">Dr. Julian</div>
                <div class="msg-content">
                    Hi, Saya Dr. Julian seorang Somolog untuk menganalisa dan memberi saran atas kuliatas tidur anda. sebelum itu apakah saya boleh meminta data anda seperti: 
                    <br />
                    <br />

                    Nama : <br />
                    Keluhan :
                </div>
            `
        }
    };

    // Chat Helper: Append a message to the chat view
    function appendMessage(sender, htmlContent) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('chat-message', sender === 'user' ? 'user-msg' : 'coach-msg');
        messageDiv.innerHTML = htmlContent;
        chatArea.appendChild(messageDiv);
        
        // Auto-scroll to bottom of chat area
        chatArea.scrollTop = chatArea.scrollHeight;
    }

    // Chat Helper: Show typing indicator
    function showTypingIndicator() {
        const indicator = document.createElement('div');
        indicator.classList.add('typing-indicator');
        indicator.id = 'typingIndicator';
        indicator.innerHTML = '<span></span><span></span><span></span>';
        chatArea.appendChild(indicator);
        chatArea.scrollTop = chatArea.scrollHeight;
        return indicator;
    }

    // Chat Helper: Remove typing indicator
    function removeTypingIndicator() {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) {
            indicator.remove();
        }
    }

    // Chat Action: Process preset click animations
    function triggerChatFlow(presetKey) {
        const data = presets[presetKey];
        if (!data) return;

        // 2. Add Typing Indicator
        showTypingIndicator();

        // 3. Trigger AI Response after latency
        setTimeout(() => {
            removeTypingIndicator();
            appendMessage('coach', data.aiResponse);
        }, data.latency);
    }

    function formatMarkdownToHTML(text) {
        let formatted = text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    
        // 1. Ubah format bold terlebih dahulu (**teks**) menjadi <strong>teks</strong>
        formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        // 2. PERBAIKAN UTAMA: Tangkap simbol poin peluru baik yang diawali baris baru maupun yang berjejer (* ** atau * )
        // Ini akan memisahkan poin-poin yang menempel di dalam satu paragraf dan memberinya baris baru yang rapi
        formatted = formatted.replace(/(?:\s*\*\s+\*?|\n\s*\*\s+)(.*?)(?=(?:\s*\*\s+\*?|\n\s*\*\s+)|$)/g, '<br>• $1');

        // 3. Match sisa line breaks (\n) manual lainnya jika ada
        formatted = formatted.replace(/\n/g, '<br>');
        
        // Membersihkan double break (<br><br>) di awal list jika tidak sengaja terbentuk
        formatted = formatted.replace(/<br><br>•/g, '<br>•');
        
        return formatted;
    }

    // Initialize with first preset
    if (chatArea) {
        triggerChatFlow('form-check');
    }

    // Preset button event listeners
    presetBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active classes
            presetBtns.forEach(b => b.classList.remove('active'));
            
            // Add active to current
            const targetBtn = e.currentTarget;
            targetBtn.classList.add('active');
            
            const presetKey = targetBtn.getAttribute('data-preset');
            triggerChatFlow(presetKey);
        });
    });

    // --- 4. CUSTOM USER INPUT ACTION (SUPPORTING REAL GEMINI API CALLS) ---
    if (chatForm) {
    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const queryText = userInput.value.trim();
        if (!queryText) return;

        // Clear Input
        userInput.value = '';

        // Append User Message ke Layar Chat
        appendMessage('user', `
            <div class="msg-meta">YOU</div>
            <div class="msg-content">${queryText}</div>
        `);

        // Tampilkan Indikator Mengetik (Loading Animation)
        showTypingIndicator();

        // Mengambil URL basis browser secara dinamis (misal: http://127.0.0.1:8000)
        const baseUrl = window.location.origin;
        const startTime = Date.now();
        
        if (apiStatusPing) {
            apiStatusPing.textContent = "CONNECTING BACKEND...";
        }
        
        try {
            // Melakukan request POST ke endpoint backend FastAPI
            const response = await fetch(`${baseUrl}/send_message`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                // Mengirimkan payload JSON sesuai skema Pydantic ChatMessage di FastAPI
                body: JSON.stringify({ message: queryText })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            // Membaca data JSON hasil kembalian dari FastAPI
            const data = await response.json();
            
            // Hitung Latency/Kecepatan respon dari server AI Anda
            const latency = ((Date.now() - startTime) / 1000).toFixed(1);
            if (apiStatusPing) {
                apiStatusPing.textContent = `LATENCY: ${latency}s`;
                apiStatusPing.classList.add('api-status-live');
            }

            // Hilangkan indikator mengetik setelah data diterima
            removeTypingIndicator();

            // Susun stuktur HTML untuk menampilkan jawaban dari Agen AI
            const htmlText = `
                <div class="msg-meta warning-text">Dr. Julian</div>
                <div class="msg-content">${formatMarkdownToHTML(data.response)}</div>
            `;
            
            // Tampilkan pesan AI ke komponen chat area
            appendMessage('coach', htmlText);

        } catch (error) {
            console.error("Backend API Error:", error);
            
            // Hilangkan indikator mengetik jika terjadi kegagalan sistem jaringan
            removeTypingIndicator();
            
            if (apiStatusPing) {
                apiStatusPing.textContent = "SERVER ERROR";
                apiStatusPing.classList.remove('api-status-live');
            }

            // Berikan feedback visual error jika server FastAPI Anda belum dijalankan
            const errorText = `
                <div class="msg-meta" style="color: #ef4444;">SYSTEM // CONNECTION ERROR</div>
                <div class="msg-content" style="color: #f87171;">
                    Gagal terhubung ke AI server. Pastikan aplikasi FastAPI Anda sudah dijalankan dengan perintah <code>uvicorn app.main:app --reload</code>.
                </div>
            `;
            appendMessage('coach', errorText);
        }
    });
    }
});
