# Make my Bot 🏠🤖

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Self-Hosted](https://img.shields.io/badge/deployment-Self--Hosted-green)
![Privacy](https://img.shields.io/badge/data-100%25_Private-purple)

**Make my Bot** is a **Self-Hosted** AI Chatbot Builder. Create RAG (Retrieval Augmented Generation) agents trained on your own data, and deploy them on your own infrastructure.

**Why Self-Host?**
*   **🔒 Data Privacy:** Your documents never leave your server. No third-party SaaS stores your knowledge base.
*   **💰 Cost Control:** Pay only for the API calls (Gemini/OpenAI) and your server hosting. No monthly subscription fees per user.
*   **⚡ No Vendor Lock-in:** You own the code. You can switch LLM providers (Gemini to GPT-4 to Llama 3) whenever you want.

---

## ✨ Features

*   **🏠 100% Self-Hosted:** Run the backend on any VPS, Docker container, or internal server.
*   **📄 Document Ingestion:** Drag & drop PDFs, Markdown, or Text files to create a local vector store.
*   **🎨 Visual Customization:** Design your widget in the browser, then export the config.
*   **🧠 Python & FastAPI:** Production-ready backend code generated automatically.
*   **🔌 Multi-Model:** Supports Google Gemini 2.5, OpenAI, and can be adapted for local LLMs (Ollama).

---

## 🚀 Quick Start (Local)

### Prerequisites

*   Node.js 18+
*   Python 3.10+
*   A Google Cloud API Key (or OpenAI).

### 1. Installation

```bash
git clone https://github.com/yourusername/make-my-bot.git
cd make-my-bot
npm install
```

### 2. Run the Builder

Start the React interface to design your bot and test your documents:

```bash
npm run start
```

---

## 🛠 Self-Hosting Guide

To go live, you need to host the "Brain" (Backend) on your own server.

### 1. Get the Backend Code
In the Visual Builder, go to the **Self-Hosting** tab and copy the Python code (`main.py`).

### 2. Deployment Options

#### Option A: VPS / Bare Metal (Ubuntu, Debian)
1.  Upload `main.py` to your server.
2.  Install dependencies: `pip install fastapi uvicorn google-genai python-multipart`
3.  Set your API Key: `export GEMINI_API_KEY="your_key"`
4.  Run: `uvicorn main:app --host 0.0.0.0 --port 80`

#### Option B: Docker (Recommended)
Create a `Dockerfile` in the same folder as `main.py`:

```dockerfile
FROM python:3.10-slim
WORKDIR /app
COPY main.py .
RUN pip install fastapi uvicorn google-genai python-multipart
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "80"]
```

Build and run:
```bash
docker build -t my-bot .
docker run -p 80:80 -e GEMINI_API_KEY="your_key" my-bot
```

#### Option C: PaaS (Railway, Render, DigitalOcean App Platform)
1.  Push the python code to a GitHub repository.
2.  Connect the repo to your PaaS provider.
3.  Add `GEMINI_API_KEY` in the environment variables settings.

### 3. Connect the Frontend
Once your backend is running (e.g., at `https://api.yourdomain.com`), update the widget embed code on your website:

```html
<script>
  window.botConfig = {
    // Point to YOUR self-hosted server
    apiUrl: "https://api.yourdomain.com", 
    botName: "My Assistant",
    primaryColor: "#2563eb"
  };
</script>
<script src="widget.js"></script>
```

---

## 🤝 Contributing

We love open source! Pull requests are welcome to help make self-hosting AI accessible to everyone.

## 📄 License

Distributed under the MIT License. You are free to modify and host this for personal or commercial use.