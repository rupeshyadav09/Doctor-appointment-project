# MediCare+ Doctor Appointment

A full-stack doctor appointment SPA built with React, Redux Toolkit and async thunks, React Router, Tailwind CSS, Express, JWT authentication, and MongoDB.

## Live Application

**Deployed URL:** `https://doctor-appointment-project-f551.onrender.com/book`

Replace the placeholder above with the public Render web-service URL before committing. The service must allow public access and the Render environment variables must include `MONGO_URI` and `JWT_SECRET`.

## Features

- Patient registration and login
- Responsive patient profile with photo upload
- Appointment booking with validation and MongoDB-backed report uploads
- Appointment history with year filtering
- Hospital services and specialist showcase
- Doctor carousel and FAQ accordion
- MongoDB persistence with an in-memory demo fallback
- Redux authentication and appointment state
- React Testing Library/Vitest unit tests

## Screenshots

Add the following screenshots to `docs/screenshots/` and update the image links before submission:

| Page | Screenshot |
|---|---|
| Homepage | ![MediCare homepage](docs/screenshots/homepage.png) |
| Patient login | ![MediCare login](docs/screenshots/login.png) |
| Patient profile | ![MediCare profile](docs/screenshots/profile.png) |
| Appointment booking | ![MediCare booking](docs/screenshots/booking.png) |
| Appointment history | ![MediCare appointments](docs/screenshots/appointments.png) |

## Demo Credentials

The application does not ship with a pre-created database account. For evaluation:

1. Open the deployed application.
2. Select **Create account**.
3. Register using the following test details:
   - **Name:** Demo Patient
   - **Email:** `demo.patient@example.com`
   - **Phone:** `5550100199`
   - **Password:** `Demo@123456`
4. Sign in and use the profile, booking, report upload, and appointment history features.

If the evaluator database is reset or uses the in-memory fallback, repeat the registration step. Do not use real or sensitive patient information.

## Architecture

```mermaid
flowchart LR
    U[Patient] -->|HTTPS| FE[React + Vite SPA]
    FE -->|REST API / JSON| BE[Node.js + Express]
    BE -->|JWT verification| AUTH[Authentication middleware]
    BE -->|Mongoose| DB[(MongoDB Atlas)]
    BE -->|Fallback when MONGO_URI is absent| MEM[In-memory demo storage]
    FE -->|Redux Toolkit| STATE[Auth and appointments state]
    BE -->|Static assets| FE
    BE -->|Render web service| CLOUD[Cloud hosting]
```

The React frontend manages page navigation and application state. It sends authenticated API requests using a JWT bearer token stored in the browser. Express validates requests, verifies the token, and performs CRUD operations through Mongoose. MongoDB Atlas persists users and appointments in production. If MongoDB is unavailable or not configured in development, the server uses temporary in-memory storage.

## API Overview

| Method | Endpoint | Authentication | Purpose |
|---|---|---:|---|
| `GET` | `/api/health` | No | Check server health and database mode |
| `POST` | `/api/auth/register` | No | Register a patient and receive a JWT |
| `POST` | `/api/auth/login` | No | Authenticate a patient and receive a JWT |
| `GET` | `/api/profile` | Bearer JWT | Retrieve the authenticated patient's profile |
| `PUT` | `/api/profile` | Bearer JWT | Update profile details and photo |
| `GET` | `/api/appointments` | Bearer JWT | Retrieve the patient's appointments |
| `POST` | `/api/appointments` | Bearer JWT | Create an appointment and optional report |
| `GET` | `/api/appointments/:id/report` | Bearer JWT | Download an appointment report |
| `GET` | `/api/services` | No | Retrieve available medical services |
| `GET` | `/api/assistant/models` | Bearer JWT | List configured AI models |
| `POST` | `/api/assistant/chat` | Bearer JWT | Send a short chat to the selected AI model |

Successful write operations return JSON. Invalid input is returned with HTTP `400`, authentication failures with `401`, duplicate registration with `409`, and missing records with `404`.

## Security and Validation

- Passwords are hashed with bcrypt.
- Protected routes verify JWT bearer tokens.
- Registration, profile, appointment, gender, age, and file inputs are validated.
- Profile images are limited to PNG, JPG, or WebP and 2 MB.
- Reports are limited to PDF, JPG, or PNG and 3 MB.
- JWT and MongoDB secrets are supplied through environment variables.
- Appointment reports are restricted to the authenticated user who created them.
- The AI assistant requires an authenticated session, limits request size and frequency, and does not save chat messages in this application.
- AI provider keys remain on the server. Do not enter passwords, account details, or identifying medical information into the assistant.

## Testing

Run the complete frontend test suite:

```bash
npm test
```

Run the production build and frontend lint:

```bash
npm run build
npm --prefix Frontend run lint
```

The Vitest suite covers public homepage rendering, login rendering, FAQ behavior, and Redux authentication state.

## Local development

```bash
npm install
npm --prefix Frontend install
npm run dev
```

Open `http://localhost:5173`. The API runs on `http://localhost:5000`.

## MongoDB setup

Copy `.env.example` to `.env` and set:

- `MONGO_URI`: MongoDB Atlas connection string
- `JWT_SECRET`: a strong random secret
- `CLIENT_URL`: allowed frontend origin

Without `MONGO_URI`, the server safely uses in-memory demo storage.

## Production Build

```bash
npm run build
npm start
```

The Express server serves the built React app from `Frontend/dist`.

## Deployment

1. Create a MongoDB Atlas database and allow network access for the Render service.
2. Push this repository to GitHub.
3. In Render, choose **New > Blueprint** and select `render.yaml`.
4. Set `MONGO_URI` to the MongoDB Atlas connection string.
5. Use a strong generated or manually configured `JWT_SECRET`.
6. Render builds the frontend and starts the Express server using:

```bash
npm install
npm --prefix Frontend install --include=dev
npm run build
npm start
```

7. Open the generated public URL and verify `/api/health`.
8. Update the live URL and screenshots in this README after deployment.

The included `render.yaml` deploys the frontend and backend together on Render's free web-service plan. Free instances can sleep while idle.

## Cloud and GenAI Integration

### Cloud

The current deployment uses Render for hosting and MongoDB Atlas for database persistence. Uploaded reports and profile images are stored as data in the existing MongoDB-backed application records. The architecture can be moved to managed object storage for larger files.

### AI Assistant and model providers

The patient area includes an AI assistant for MediCare+ navigation, appointment questions, and general health education. It is not a diagnostic or treatment tool. For personal medical decisions, contact a qualified clinician; for emergencies, contact local emergency services.

The backend supports OpenAI's Responses API and Google's Gemini Interactions API. Provider keys are read only by the server, and the assistant screen offers models only for providers with a configured key. Set one or both providers in the deployment environment:

```env
OPENAI_API_KEY=your-openai-key
OPENAI_MODELS=gpt-6.2-sol,gpt-6-luna
GEMINI_API_KEY=your-gemini-key
GEMINI_MODELS=gemini-3.8-flash,gemini-3.5-flash-lite
```

The model lists are comma-separated and can be changed to model IDs enabled for your provider accounts. Chat history stays in page memory and is not saved by this app. Messages are sent to the selected provider to generate replies, so review that provider's data handling terms before deployment. The assistant does not receive the patient's profile, appointments, or uploaded reports.

