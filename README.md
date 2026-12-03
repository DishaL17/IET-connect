# IET Connect — Campus Communication & Marketplace Portal

**IET Connect** is a full-stack campus collaboration and marketplace web application built for students and student organizations. It brings together a peer-to-peer marketplace (buy, sell, and rent academic gear), a lost-and-found tracker, real-time private messaging, club announcements, and student verification in one responsive portal.

---

## Key Features

* **Authentication & Demo Access**: JWT-based registration, login, password reset flow, and a 1-click **IET Connect Demo** student account (`demo.student@ietdavv.edu.in`) for instant evaluation.
* **Campus Marketplace**: List items for **Sell** or **Rent**, browse listings by category, search in real time from the top bar, and start a direct chat with the seller.
* **Lost & Found System**: Report lost or found campus belongings with locations, descriptions, and images.
* **Real-Time Messaging**: Private 1-on-1 chat powered by **Socket.io** with persistent conversation history, unread message tracking, and mobile back-navigation support.
* **Club Announcements & Management**: View latest campus announcements, create club announcements (for approved club admins/global admins), and manage club approvals.
* **My Posts Dashboard**: Manage all personal item listings and club announcements from a single responsive view.
* **Profile, Verification & Settings**: Update profile details, submit college roll/enrollment numbers for student verification, change passwords, and send feedback.
* **Responsive Design**: Adaptive layout with a fixed sidebar on desktop (`>= 769px`) and a bottom navigation bar on mobile (`<= 768px`).

---

## Tech Stack

* **Frontend**: React 18, Vite 6, React Router DOM 6, Socket.io Client, CSS3 (Responsive Grid & Flexbox), Lucide React, Font Awesome, Flaticon Uicons.
* **Backend**: Node.js, Express 5, Socket.io, JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `cors`, `dotenv`.
* **Database**: MongoDB Atlas with Mongoose ODM.

---

## Project Structure

```text
campus-connect/
├── cc-backend/
│   ├── config/
│   │   └── db.js                 # MongoDB Atlas connection
│   ├── models/
│   │   ├── Announcement.js       # Club announcement schema
│   │   ├── Feedback.js           # User feedback schema
│   │   ├── Item.js               # Marketplace & Lost/Found schema
│   │   ├── Review.js             # User rating/review schema
│   │   ├── club.js               # Campus club schema
│   │   ├── message.js            # Chat message schema
│   │   └── user.js               # User, role & verification schema
│   ├── package.json
│   └── server.js                 # Express REST API & Socket.io server
├── cc-frontend/
│   ├── public/                   # Static images & logos
│   ├── src/
│   │   ├── api/                  # Fetch wrapper & endpoint definitions
│   │   ├── components/           # Layout, ProtectedRoute, cards & modals
│   │   ├── context/              # AuthContext (JWT, profile & Socket.io)
│   │   ├── pages/                # Auth, Home, Items, MyPosts, Announcements, Clubs, Messages, Settings
│   │   ├── styles/               # Modular & responsive stylesheets
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── package.json
```

---

## Local Setup & Running

### 1. Prerequisites
* Node.js (v18+ recommended)
* MongoDB Atlas URI (or local MongoDB instance)

### 2. Backend Setup
Create `cc-backend/.env`:
```env
MONGO_URI=<your-mongodb-connection-string>
PORT=5000
JWT_SECRET=<your-jwt-secret>
```

Install dependencies and start the backend server from the root directory (`campus-connect`):
```bash
npm install
npm run backend
```
The API and Socket.io server will start on `http://localhost:5000`.

### 3. Frontend Setup
Create `cc-frontend/.env` (optional, defaults to `http://localhost:5000`):
```env
VITE_API_URL=http://localhost:5000
```

Install frontend dependencies and start Vite:
```bash
cd cc-frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Live Demo
* **Frontend**: https://iet-connect-dun.vercel.app
* **Backend API**: https://iet-connect-escl.onrender.com
