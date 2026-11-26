# MediCare+ Doctor Appointment

A full-stack doctor appointment SPA built with React, Redux Toolkit dependencies, React Router, Tailwind CSS, Express, JWT authentication, and MongoDB.

## Features

- Patient registration and login
- Responsive patient profile
- Appointment booking with validation and report name
- Appointment history with year filtering
- Hospital services and specialist showcase
- FAQ accordion
- MongoDB persistence with an in-memory demo fallback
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

The included `render.yaml` can deploy the app on Render. Set `MONGO_URI` in the Render dashboard; `JWT_SECRET` is generated automatically. Connect the repository, choose Blueprint, and deploy.
