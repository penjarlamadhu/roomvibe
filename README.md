# RoomVibe – Frontend

RoomVibe is a MERN-stack roommate and room-sharing platform designed to help people find compatible roommates and shared accommodation based on lifestyle, location, budget, and preferences.

The frontend provides a responsive interface for discovering rooms, finding roommates, managing connections, and communicating securely.

## Features

- User registration and login
- Email and phone OTP verification
- User onboarding and profile management
- Lifestyle and roommate preferences
- Find compatible roommates
- Search and filter available rooms
- Create and manage room listings
- Send and manage connection requests
- Private messaging after connection acceptance
- Notifications
- Saved profiles
- Privacy and account settings

## Technology Stack

| Technology | Purpose |
|---|---|
| React | User interface |
| Vite | Development server and build tool |
| JavaScript | Application logic |
| Tailwind CSS | Styling |
| React Router | Client-side routing |
| Socket.IO Client | Real-time communication |
| Lucide React | Icons |

## Project Structure

```text
client/
│
├── public/
│   └── favicon.svg
│
├── src/
│   ├── components/
│   │   ├── chat/
│   │   ├── common/
│   │   ├── layout/
│   │   ├── listing/
│   │   ├── matching/
│   │   └── profile/
│   │
│   ├── context/
│   ├── hooks/
│   ├── pages/
│   │   ├── connections/
│   │   ├── dashboard/
│   │   ├── messages/
│   │   ├── notifications/
│   │   ├── onboarding/
│   │   ├── public/
│   │   ├── roommates/
│   │   ├── rooms/
│   │   ├── saved/
│   │   ├── settings/
│   │   └── routes/
│   │
│   ├── services/
│   ├── styles/
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
│
├── .env
├── .env.example
├── .gitignore
├── index.html
├── vite.config.js
└── README.md
```

## Environment Variables

Create a `.env` file in the frontend root directory.

```env
VITE_API_URL=http://localhost:5000/api
```

The API URL connects the frontend to the Express backend.

Never store private credentials or database passwords in frontend environment variables.

## Installation

After configuring the project dependencies, run:

```bash
npm install
```

## Start Development Server

```bash
npm run dev
```

The application will run at:

```text
http://localhost:5173
```

## Build for Production

```bash
npm run build
```

## Preview Production Build

```bash
npm run preview
```

## Backend

The frontend communicates with the RoomVibe backend through REST APIs and Socket.IO.

Backend technology:

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Socket.IO

## Project Goal

Build a practical, secure, and user-friendly roommate discovery platform using the MERN stack, with deterministic compatibility matching rather than AI-based recommendations.

---

**RoomVibe** – Find your space. Find your people.