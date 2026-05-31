# Speech-to-Text App

A simple web app to convert your speech into text using your microphone.

---

## Project Structure

```
speech-to-text/
├── backend/        ← Python Flask server
│   ├── app.py
│   └── requirements.txt
└── frontend/       ← Next.js UI
    ├── src/app/
    │   ├── page.tsx
    │   ├── layout.tsx
    │   └── globals.css
    └── package.json
```

---

## Setup & Run

### Step 1 — Backend (Flask)

Open a terminal and run:

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate it (Windows)
venv\Scripts\activate

# Activate it (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the server
python app.py
```

Backend will run at: http://localhost:5000

> Note: SpeechRecognition uses Google's free API — no API key needed.

---

### Step 2 — Frontend (Next.js)

Open a **second terminal** and run:

```bash
cd frontend

npm install

npm run dev
```

Frontend will run at: http://localhost:3000

---

## How to Use

1. Open http://localhost:3000 in Chrome
2. Click the red mic button
3. Allow microphone access when asked
4. Speak clearly
5. Click stop — your transcript appears!
6. Copy or download the text

---

## Troubleshooting

- **"Cannot connect to backend"** → Make sure Flask is running (`python app.py`)
- **"Could not understand audio"** → Speak clearly, reduce background noise
- **Microphone not working** → Use Chrome, allow mic permissions
