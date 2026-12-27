# KrikBuzz Live

A real-time, full-stack cricket match centre that combines live cricket simulation, WebSocket-based score updates, fan predictions, leaderboards, moderated fan chat and AI-powered match insights.

Built for the India AI Open — Full Stack Development, Build Level assignment.

## Live Deployment

| Service               | URL                                                   |
| --------------------- | ----------------------------------------------------- |
| Live application      | https://krikbuzz-teal.vercel.app                      |
| Backend API           | https://krikbuzz-backend-ge3y.onrender.com/api        |
| Swagger documentation | https://krikbuzz-backend-ge3y.onrender.com/docs       |
| Health check          | https://krikbuzz-backend-ge3y.onrender.com/api/health |
| GitHub repository     | https://github.com/Nagendrav08/KrikBuzz               |

The deployed application runs independently of the local development environment. Register a fan account on the live application to try authenticated features. The free backend may require a cold start after inactivity.

## Features

- **Live Scoreboard:** Real-time runs, wickets, overs, innings and run rate.
- **Ball-by-Ball Feed:** Persistent delivery history with increasing sequence numbers.
- **Live Match Simulator:** Automatically generates cricket deliveries at a configured three-second interval.
- **Real-Time WebSockets:** Broadcasts deliveries to connected fans without page refreshes.
- **Reconnection and Replay:** Recovers missed deliveries in sequence order after network interruptions.
- **Fan Predictions:** Predict the runs bucket for the upcoming over.
- **Live Leaderboard:** Automatically calculates and displays prediction points.
- **Fan Chat:** Real-time match-specific conversations with Redis rate limiting and AI moderation.
- **AI Commentary:** Background generation of ball-by-ball commentary using Gemini.
- **Ask the Match:** Answers match-related questions using persisted match data.
- **Authentication:** JWT-based authentication with fan and admin roles.
- **Admin Dashboard:** Match monitoring, API health monitoring and manual delivery generation.
- **Responsive Interface:** Mobile-friendly design with loading, empty and error states.

## Technology Stack

| Layer                   | Technologies                            |
| ----------------------- | --------------------------------------- |
| Frontend                | React, JavaScript, Vite, Tailwind CSS   |
| Routing                 | React Router                            |
| API Communication       | Axios                                   |
| UI Components           | Lucide React, Recharts, React Hot Toast |
| Backend                 | Python, FastAPI, Uvicorn                |
| Database                | PostgreSQL, Supabase                    |
| ORM                     | SQLAlchemy                              |
| Database Migrations     | Alembic                                 |
| Real-Time Communication | Native WebSockets                       |
| Rate Limiting           | Redis, Upstash                          |
| Authentication          | JWT, PyJWT, Argon2                      |
| Artificial Intelligence | Google Gemini API                       |
| Validation              | Pydantic                                |
| Testing                 | Pytest, Pytest-Asyncio, HTTPX           |
| Version Control         | Git, GitHub                             |

## Project Structure

```text
KrikBuzz/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── realtime/
│   │   ├── simulator/
│   │   ├── workers/
│   │   └── main.py
│   ├── alembic/
│   ├── tests/
│   ├── .env.example
│   ├── .python-version
│   ├── create_admin.py
│   ├── alembic.ini
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── .gitignore
├── README.md
└── ARCHITECTURE.md
```

## Local Development Setup

### Prerequisites

- Python 3.12
- Node.js 24 and npm
- Git
- PostgreSQL database
- Redis instance
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/Nagendrav08/KrikBuzz.git
cd KrikBuzz
```

### 2. Backend Setup

The following commands are for Windows PowerShell.

```powershell
cd backend

py -3.12 -m venv .venv

.\.venv\Scripts\Activate.ps1

python -m pip install -r requirements.txt

Copy-Item .env.example .env
```

Configure the backend environment variables in `.env`.

### Backend Environment Variables

```env
APP_NAME=KrikBuzz Live
APP_ENV=development
DEBUG=true

DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/krikbuzz

REDIS_URL=rediss://default:YOUR_TOKEN@YOUR_HOST:6379

GEMINI_API_KEY=YOUR_GEMINI_API_KEY
GEMINI_MODEL=gemini-3.1-flash-lite

JWT_SECRET_KEY=YOUR_SECRET_KEY
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

FRONTEND_URL=http://localhost:5173

SIMULATOR_ENABLED=true
SIMULATOR_INTERVAL_SECONDS=3

COMMENTARY_ENABLED=true
COMMENTARY_BATCH_SIZE=100
COMMENTARY_POLL_SECONDS=5
COMMENTARY_QUOTA_COOLDOWN_SECONDS=3600
COMMENTARY_MAX_RETRY_SECONDS=300
```

Replace the placeholder values with valid credentials.

Create the PostgreSQL database before running migrations. A hosted PostgreSQL connection string can also be used.

Generate a secure JWT secret using:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

Never commit actual environment files, API keys, passwords or access tokens.

### 3. Database Migrations

From the backend directory:

```bash
python -m alembic upgrade head
```

### 4. Start the Backend

```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Backend URLs:

- API: http://127.0.0.1:8000/api
- Swagger documentation: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/api/health

The demo match is initialized during application startup. The simulator and commentary worker start when enabled.

### 5. Frontend Setup

Open a separate terminal from the repository root.

```powershell
cd frontend

npm ci

Copy-Item .env.example .env
```

Configure the frontend environment variables:

```env
VITE_API_URL=http://127.0.0.1:8000/api
VITE_WS_URL=ws://127.0.0.1:8000/ws
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:5173.

## Test Accounts

### Fan Account

Create a fan account using the signup page.

Example local test credentials:

- Name: Demo Fan
- Email: fan@example.com
- Password: DemoFan123!

These are suggested local test credentials, not pre-seeded production credentials. Register the account before attempting login.

Fans can access live matches, submit predictions, participate in chat and use Ask the Match.

### Admin Account

Create an administrator using the backend utility:

```bash
python create_admin.py
```

Enter an email address, name and secure password when prompted.

Admin users can access the administration dashboard and manually generate deliveries.

Public signup always creates a fan account. Administrator credentials must not be published in the repository.

## API Reference

| Method | Endpoint                          | Access            |
| ------ | --------------------------------- | ----------------- |
| GET    | `/api/health`                     | Public            |
| POST   | `/api/auth/signup`                | Public            |
| POST   | `/api/auth/login`                 | Public            |
| GET    | `/api/matches`                    | Public            |
| GET    | `/api/matches/{id}/balls?since=0` | Public            |
| POST   | `/api/matches/{id}/predictions`   | Fan               |
| GET    | `/api/matches/{id}/leaderboard`   | Public            |
| GET    | `/api/matches/{id}/chat`          | Public            |
| POST   | `/api/matches/{id}/chat`          | Fan               |
| POST   | `/api/matches/{id}/ask`           | Fan               |
| POST   | `/api/matches/{id}/simulate`      | Admin             |
| WS     | `/ws?matchId=demo&since=0`        | Match subscribers |

Protected endpoints require an Authorization header containing a valid Bearer token.

### Prediction Request

```json
{
  "innings": 1,
  "over": 2,
  "bucket": "6-10"
}
```

Available prediction buckets:

- 0-5 runs
- 6-10 runs
- 11+ runs

Predictions must target the currently eligible upcoming over.

### Chat Request

```json
{
  "text": "Great batting performance!"
}
```

### Ask the Match Request

```json
{
  "question": "Who is the top scorer?"
}
```

The response contains an answer calculated from stored match data.

## Prediction Scoring

| Prediction Outcome | Points |
| ------------------ | ------ |
| Correct bucket     | 10     |
| Adjacent bucket    | 3      |
| Incorrect bucket   | 0      |

Predictions are locked when the corresponding over begins. Each fan can submit only one prediction per innings and over.

The leaderboard is updated after predictions are settled.

## WebSocket Reconnection

Each delivery has a monotonically increasing sequence number within its match.

The frontend tracks the latest received sequence number.

For example:

```text
/ws?matchId=demo&since=5078
```

The backend retrieves stored deliveries with sequence numbers greater than 5078, sends them in order and then continues broadcasting live deliveries.

This allows the frontend to recover missed deliveries after temporary network interruptions.

## AI Integration

### Ball-by-Ball Commentary

The simulator persists deliveries independently of AI processing.

A background commentary worker retrieves pending deliveries, sends batches of structured ball data to Gemini and persists the returned commentary.

The live feed remains available while commentary is pending. The frontend displays factual delivery information until generated commentary becomes available.

### Ask the Match

The question-answering pipeline uses a hybrid approach:

1. Recognize common supported questions using a local intent mapping.
2. Use Gemini to classify more complex questions into supported intents.
3. Retrieve the relevant statistics from PostgreSQL.
4. Construct the answer using deterministic backend logic.
5. Refuse questions that cannot be answered from supported match data.

The language model does not calculate or supply the numerical statistics in the final answer.

### Chat Moderation

Chat messages are checked against a Redis-backed rate limiter and then evaluated by Gemini for inappropriate content.

Rejected messages receive HTTP 422.

Exceeding five message attempts within ten seconds receives HTTP 429.

If moderation is unavailable, the application rejects the request rather than publishing unmoderated content.

## Automated Testing

Keep the backend running before executing integration tests.

From the backend directory:

```bash
python -m pip check

python -m compileall -q app

python -m pytest tests -v -s
```

### Verified Local Test Results

Test date: December 27, 2026.

| Test                              | Result |
| --------------------------------- | ------ |
| Redis chat rate limiting          | Passed |
| WebSocket reconnection and replay | Passed |
| 50-client WebSocket load test     | Passed |
| Backend dependency check          | Passed |
| Backend Python compilation        | Passed |

All three automated tests passed in 60.57 seconds.

### WebSocket Load Test Results

- Concurrent clients: 50
- Tested deliveries: 5
- Expected client-delivery messages: 250
- Received client-delivery messages: 250
- Message delivery success: 100%
- Mean client arrival spread: 21.56 ms
- Maximum client arrival spread: 42.16 ms

These measurements represent the difference between client receipt times during the local test. They do not represent absolute end-to-end latency or production-scale performance.

### Reconnection Test Results

```text
Last received sequence: 5078

Recovered sequences:
5079
5080
5081
5082

Continued live sequence: 5083
```

All missed deliveries were recovered in order.

### Manual Verification

- Fan signup and login
- Invalid login rejection
- Duplicate signup rejection
- Live scoreboard updates
- Prediction submission and duplicate rejection
- Leaderboard updates
- Real-time fan chat
- AI moderation
- Match question answering
- Unsupported question refusal
- Commentary updates
- Admin manual simulation
- Fan access to admin endpoint rejected with HTTP 403
- Unauthenticated admin request rejected with HTTP 401
- Responsive admin interface

### Frontend Verification

```bash
npm run lint

npm run build
```

Verified results:

- ESLint: zero errors and zero warnings.
- Production build: successful.
- Build time: 1.16 seconds.
- JavaScript bundle: approximately 129.41 KB gzipped.
- CSS bundle: approximately 6.65 KB gzipped.

### Production Verification

Test date: December 27, 2026.

The developer reported the following manual end-to-end checks as passed against the deployed application, with the local backend stopped.

| Feature                          |    Passed | Checks                                                                                                             |
| -------------------------------- | --------: | ------------------------------------------------------------------------------------------------------------------ |
| Authentication and authorization |       3/3 | Incognito signup, login/logout, admin access restriction                                                           |
| Live scoring and WebSockets      |       4/4 | Score updates, approximately three-second deliveries, two-window fan-out, recovery after a 15-second disconnection |
| Predictions                      |       3/3 | Submission, duplicate rejection, points and leaderboard updates                                                    |
| Fan chat                         |       4/4 | Normal message, cross-window delivery, abuse rejection, rate limiting                                              |
| AI features                      |       4/4 | Commentary updates, current score, top scorer, unsupported question refusal                                        |
| User experience                  |       3/3 | Mobile device mode, match route refresh, incognito access without local servers                                    |
| **Total**                        | **21/21** | **No reported failures**                                                                                           |

These are manual functional checks, not a production load test or a guarantee of continuous availability. The 50-client automated test described above was performed locally.

## Assignment Feature Status

| Requirement                                       | Implementation Status                                            |
| ------------------------------------------------- | ---------------------------------------------------------------- |
| M1 - Authentication and role enforcement          | Implemented and tested                                           |
| M2 - Persistent live deliveries and scoreboard    | Implemented                                                      |
| M3 - WebSocket broadcasting and replay            | Implemented; local automated and production manual checks passed |
| M4 - Predictions and leaderboard                  | Implemented                                                      |
| M5 - Real-time chat, moderation and rate limiting | Implemented and tested                                           |
| M6 - AI commentary and grounded match Q&A         | Implemented with commentary latency limitations                  |
| M7 - Responsive interface and product quality     | Implemented; accessibility coverage is not exhaustive            |
| G1 - Multi-instance WebSocket broadcasting        | Not implemented                                                  |
| G2 - AI innings summary                           | Not implemented                                                  |

## Engineering Trade-offs and Limitations

- The WebSocket connection manager currently operates within a single backend process.
- Redis is used for distributed chat rate limiting, not WebSocket Pub/Sub.
- The cricket simulator uses simplified delivery and player-selection rules rather than a complete professional cricket rules engine.
- Commentary is generated in batches of 100 deliveries to conserve AI API quota.
- At one delivery every three seconds, collecting a full commentary batch can take approximately five minutes.
- AI commentary availability depends on provider quota and service availability.
- Commentary prompts constrain generated text to delivery facts, but do not mathematically guarantee factual accuracy.
- Ask the Match supports predefined match-data intents rather than unrestricted questions.
- The 50-client load test was local; production-scale load testing has not been performed.
- Render free compute can spin down during inactivity, interrupting the simulator and causing cold-start delays. Continuous availability through January 31, 2027 is not guaranteed.

## AI Usage Log

AI assistance was used during development for:

| Development Area        | AI Assistance                                              |
| ----------------------- | ---------------------------------------------------------- |
| Architecture            | Planning modular frontend and backend components           |
| Backend                 | Scaffolding routes, models, services and validation        |
| Frontend                | Component design, state management and responsive styling  |
| Real-Time Communication | WebSocket connection management and replay logic           |
| Database                | Schema design, constraints and migration guidance          |
| Authentication          | JWT authentication and role enforcement guidance           |
| Testing                 | Test implementation, debugging and interpretation          |
| AI Integration          | Commentary prompts, moderation and question classification |
| Optimization            | Commentary batching and local intent recognition           |
| Documentation           | README and architecture documentation                      |

ChatGPT provided implementation guidance, code suggestions, debugging assistance and explanations during development.

The developer integrated the implementation, executed commands locally, configured external services and performed manual and automated verification.

The runtime application uses Google Gemini for commentary, moderation and complex question classification.

## Deployment

### Production Infrastructure

| Component     | Hosting / configuration                                                         |
| ------------- | ------------------------------------------------------------------------------- |
| Frontend      | Vercel, Vite, root directory `frontend`                                         |
| Backend       | Render, Frankfurt, free compute (0.1 CPU, 512 MB RAM), root directory `backend` |
| Database      | Supabase PostgreSQL                                                             |
| Rate limiting | Upstash Redis                                                                   |
| AI            | Google Gemini                                                                   |

### Render Backend

- Python version: `3.12.10`
- Branch: `main`
- Build command: `pip install -r requirements.txt`
- Start command: `python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Health check: `/api/health`
- Auto-deploy: On Commit

Configure backend secrets in Render environment variables, using the keys in `backend/.env.example`. Set `APP_ENV=production`, `DEBUG=false`, `PYTHON_VERSION=3.12.10` and `FRONTEND_URL=https://krikbuzz-teal.vercel.app`. Keep the simulator and commentary worker enabled. Apply Alembic migrations before starting against a new database; the deployed database already had its migrations applied.

Use a single backend process with the current in-memory WebSocket manager and simulator. Do not run a local simulator against the same production database simultaneously.

### Vercel Frontend

- Framework preset: Vite
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- SPA routing: `frontend/vercel.json` rewrites client routes to `index.html`.

Production environment variables:

```env
VITE_API_URL=https://krikbuzz-backend-ge3y.onrender.com/api
VITE_WS_URL=wss://krikbuzz-backend-ge3y.onrender.com/ws
```

Only public endpoint URLs belong in frontend environment variables. Never expose database credentials, Redis tokens, JWT secrets or Gemini API keys in Vite variables.

The production frontend origin is configured in the backend CORS settings. Deployment and manual production verification were completed on December 27, 2026. Free-tier sleeping and external service quotas remain operational limitations; uninterrupted hosting is not guaranteed.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for system design, database relationships, real-time communication, AI processing and scalability considerations.

## Author

Nagendra V

GitHub: https://github.com/Nagendrav08
