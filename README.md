# MediCare+ Doctor Appointment

A full-stack doctor appointment SPA built with React, Redux Toolkit and async thunks, React Router, Tailwind CSS, Express, JWT authentication, and MongoDB.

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

## Production build

```bash
npm run build
npm start
```

The Express server serves the built React app from `Frontend/dist`.

## Hosting

The included `render.yaml` deploys the frontend and backend together on Render's free web-service plan. Set `MONGO_URI` and `JWT_SECRET` in the Render dashboard (the Blueprint can generate `JWT_SECRET`). Use the configured build command to include frontend build dependencies. Free instances can sleep while idle.
