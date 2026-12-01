# ChatSphere — Real-Time Chat Application

A MERN-style full-stack real-time chat capstone with Socket.IO.

## Features
- Register/login with bcrypt password hashing and JWT
- Private direct conversations and group rooms
- Room creation and membership
- Real-time messages using Socket.IO
- Online/offline presence
- Typing indicator
- Persistent MongoDB messages and room history
- Unread/read tracking (read receipts stored on messages)
- Message edit (15-minute window) and delete for sender or room admin
- Emoji reactions
- User search
- Light/dark theme toggle
- Responsive UI

## Stack
React + Vite, Express, MongoDB/Mongoose, Socket.IO, JWT, bcryptjs.

## Run locally
1. Install Node.js LTS and MongoDB (local) or create a MongoDB Atlas database.
2. In `server`, copy `.env.example` to `.env` and set `MONGO_URI` and a long random `JWT_SECRET`.
3. Terminal 1:
   ```bash
   cd server
   npm install
   npm run dev
   ```
4. Terminal 2:
   ```bash
   cd client
   npm install
   npm run dev
   ```
5. Open the Vite URL shown (usually http://localhost:5173).

## Notes
- Create the first account through Register. Admin role promotion is currently a database-level task: set a user's `role` to `admin` in MongoDB.
- For deployment, set `CLIENT_URL`, `MONGO_URI`, `JWT_SECRET`, and `VITE_API_URL` appropriately.
- File uploads, end-to-end encryption, video/voice calls and moderation audit logs are planned extensions, not included in this ZIP version.
