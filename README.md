<div align="center">

# 🎙️ MindSpeak AI

**A multi-tenant SaaS platform for building and testing real-time, full-duplex voice AI agents.**

Create an agent, give it instructions, and talk to it live in the browser. Every call is saved with its transcript and audio recording.

![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![WebRTC](https://img.shields.io/badge/WebRTC-333333?logo=webrtc&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)
![Azure](https://img.shields.io/badge/Azure-0078D4?logo=microsoftazure&logoColor=white)
![Azure Pipelines](https://img.shields.io/badge/CI%2FCD-Azure_Pipelines-2560E0?logo=azurepipelines&logoColor=white)

`voice-ai` · `webrtc` · `full-duplex` · `realtime` · `openai` · `gpt-live` · `fastapi` · `react` · `saas` · `multi-tenant` · `supabase` · `azure`

![MindSpeak AI demo](docs/demo.gif)

▶️ **[Watch the full demo on YouTube](https://youtu.be/YOUR_VIDEO_ID)**

</div>

---

## ✨ Features

- **Full-duplex voice calls**: the agent and the caller can talk at the same time and interrupt each other, like a real phone call. Built on OpenAI **GPT-Live** (`gpt-live-1.2`) over **WebRTC**.
- **Agent builder**: set the name, instructions (system prompt), model and voice from 17+ voices. The agent speaks first, so it works for outbound-style calls.
- **Live transcript**: both sides of the conversation appear as you talk, joined into clean lines per speaker.
- **Call recordings**: the browser mixes the microphone and agent audio into one file. It is stored in a private Supabase Storage bucket and played back through short-lived signed URLs.
- **Call history**: every call is saved with status, duration, transcript and recording.
- **Multi-tenant data model**: tenants, users, agents, agent versions, calls, transcripts and analytics, with Alembic migrations.
- **Secure by design**: the OpenAI key never reaches the browser. The backend opens the voice session and only passes back the WebRTC answer.
- **CI/CD**: every push to `main` runs the tests, then deploys the backend to Azure App Service and the frontend to Azure Static Web Apps.

---

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph Browser["🧑 Browser (React + Vite)"]
        UI[Dashboard & Agent Builder]
        RTC[WebRTC peer connection<br/>mic + agent audio]
        REC[MediaRecorder<br/>mixed call recording]
    end

    subgraph Azure["☁️ Azure"]
        SWA[Static Web Apps<br/>frontend]
        API[App Service<br/>FastAPI + Gunicorn]
    end

    subgraph Supabase["🗄️ Supabase"]
        DB[(Postgres<br/>tenants · agents · calls · transcripts)]
        ST[(Storage<br/>private recordings bucket)]
    end

    OAI[🤖 OpenAI GPT-Live<br/>/v1/live/sessions]

    SWA -- serves --> UI
    UI -- REST /api/v1 --> API
    RTC -- 1. SDP offer --> API
    API -- 2. create session + API key --> OAI
    OAI -- 3. SDP answer --> API
    API -- 4. SDP answer --> RTC
    RTC <== 5. live audio + events ==> OAI
    REC -- upload recording --> API
    API --> DB
    API --> ST
```

### How a voice call works

1. The browser creates a **call record**, asks for the microphone and builds a WebRTC **offer**.
2. It sends the offer and the `agent_id` to `POST /api/v1/voice/session`.
3. The backend loads the agent's instructions and voice, then opens a GPT-Live session with OpenAI. **The API key stays on the server.**
4. OpenAI's **answer** goes back to the browser, and audio then flows **directly** between the browser and OpenAI. Our server is not in the audio path, which keeps latency low.
5. Transcript events arrive on the `oai-events` data channel and are saved line by line.
6. When the call ends, the mixed recording is uploaded to `POST /api/v1/calls/{id}/recording` and the call is marked finished.

---

## 🧰 Tech stack

| Layer | Technology |
|---|---|
| Voice AI | OpenAI GPT-Live (`gpt-live-1.2`), WebRTC, data channel events |
| Backend | Python 3.12, FastAPI, SQLAlchemy 2, Alembic, psycopg 3, httpx, Gunicorn + Uvicorn workers |
| Frontend | React 19, TypeScript, Vite 6, MediaRecorder + Web Audio API |
| Database & storage | Supabase Postgres, Supabase Storage (private bucket, signed URLs) |
| Cloud | Azure App Service (Linux), Azure Static Web Apps |
| CI/CD | Azure DevOps Pipelines: test → deploy backend → deploy frontend |
| Testing | pytest |

---

## 📁 Project structure

```
.
├── backend/
│   ├── main.py                 # FastAPI app, CORS, health check
│   ├── api/                    # Routes: voice, agents, calls, workspace, auth
│   ├── agents/voiceagent.py    # Builds the GPT-Live session from an agent
│   ├── service/
│   │   ├── openai_live.py              # Talks to OpenAI /v1/live/sessions
│   │   └── voicecallstorage_service.py # Supabase Storage uploads + signed URLs
│   ├── models/                 # SQLAlchemy models (tenant, agent, call, transcript…)
│   ├── migrations/             # Alembic migrations
│   └── tests/                  # pytest
├── frontend/
│   └── src/
│       ├── App.tsx, screens.tsx  # Dashboard, agent builder, call history
│       ├── useVoiceSession.ts    # WebRTC call, live transcript, recording
│       └── api.ts                # Backend client
└── infra/
    └── azure-pipelines.yml     # CI/CD pipeline
```

---

## 🚀 Getting started

### Prerequisites

- Python **3.12**
- Node.js **22**
- A [Supabase](https://supabase.com) project (Postgres + Storage)
- An [OpenAI](https://platform.openai.com) API key with access to GPT-Live

### 1. Clone

```bash
git clone https://github.com/kungumabalaji/GPT-5-multi-modal-full-duplex-Voice-AI-Agent-SaaS-platform.git
cd GPT-5-multi-modal-full-duplex-Voice-AI-Agent-SaaS-platform
```

### 2. Backend

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt -r requirements-dev.txt

cp .env.example .env               # then fill in the values (see below)
alembic upgrade head               # create the database tables
uvicorn main:app --reload          # http://localhost:8000
```

Check it works: open http://localhost:8000/health.

### 3. Frontend

```bash
cd frontend
npm ci
npm run dev                        # http://localhost:5173
```

In development, the frontend talks to `http://localhost:8000/api/v1` automatically.

### 4. Make your first call

1. Open http://localhost:5173 and go to **AI Agents**.
2. Create an agent, write its **Instructions** and click **Save**.
3. Click **Start voice test** and allow the microphone.
4. Talk, then click **Stop**. The call appears in **Call History** with its transcript and recording.

### Environment variables

Set these in `backend/.env` locally, or as App Settings in Azure. **Never commit `.env`.**

| Name | Required | What it is |
|---|---|---|
| `OPENAI_API_KEY` | ✅ | OpenAI API key (server only) |
| `DATABASE_URL` | ✅ | Supabase Postgres connection string |
| `SUPABASE_URL` | ✅ | Your Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ for recordings | Supabase secret key, used to upload and sign recordings |
| `RECORDINGS_BUCKET` | | Storage bucket name (default `call-recordings`) |
| `CORS_ORIGINS` | | Allowed frontend origins, comma separated |
| `ENABLE_API_DOCS` | | `true` to turn on `/docs` (off by default) |
| `MICROSOFT_TENANT_ID`, `MICROSOFT_CLIENT_ID`, `MICROSOFT_API_AUDIENCE` | | Microsoft Entra ID sign-in (in progress) |

The frontend needs **`VITE_API_BASE_URL`** at build time for production builds. The build stops with an error if it is missing.

### Run the tests

```bash
cd backend
python -m pytest
```

---

## ☁️ Deployment (Azure DevOps CI/CD)

The pipeline in [`infra/azure-pipelines.yml`](infra/azure-pipelines.yml) runs on every push to `main`:

```mermaid
flowchart LR
    A[git push main] --> B[🧪 Test<br/>pytest + frontend build]
    B -->|pass| C[🐍 Deploy backend<br/>Azure App Service]
    C --> D[⚛️ Deploy frontend<br/>Azure Static Web Apps]
```

- **Test**: installs Python 3.12 and runs `pytest`, then builds the frontend with Node 22. If anything fails, nothing is deployed.
- **Deploy backend**: zips `backend/` and deploys it to App Service. Azure installs the requirements (Oryx build) and starts Gunicorn with Uvicorn workers.
- **Deploy frontend**: builds the React app pointed at the live API and uploads `frontend/dist` to Static Web Apps.

The pipeline needs an Azure service connection and a secret variable, `SWA_DEPLOYMENT_TOKEN`. Runtime secrets live in App Service settings, never in the repo.

---

## 🗺️ Roadmap

- [x] Multi-tenant data model and REST API
- [x] Full-duplex voice agents on GPT-Live
- [x] Live transcripts and call recordings
- [x] CI/CD to Azure
- [ ] Sign-in with Microsoft Entra ID
- [ ] Knowledge base (RAG) for agents
- [ ] Phone numbers (inbound and outbound PSTN calls)
- [ ] Call analytics and summaries dashboard

---

## 👤 Author

**Kunguma Balaji Nagarajan**: [GitHub](https://github.com/kungumabalaji) · [LinkedIn](https://www.linkedin.com/in/YOUR_LINKEDIN)

If you find this project interesting, please ⭐ the repo!
