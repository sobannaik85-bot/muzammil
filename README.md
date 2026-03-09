# 🌟 YelpClone - Business Review Platform

> **Diploma Final Year Project** — An advanced, full-stack Yelp-like platform built with the MERN stack (MongoDB, Express, React, Node.js). Completely FREE to build & deploy.

![Tech Stack](https://img.shields.io/badge/Stack-MERN-green) ![Cost](https://img.shields.io/badge/Cost-$0-blue) ![License](https://img.shields.io/badge/License-MIT-yellow)

---

## 🚀 Features

### Core Features
- ✅ **User Authentication** — Register, Login, JWT-based auth
- ✅ **Business Listings** — Create, edit, search businesses with categories
- ✅ **Review System** — Star ratings, text reviews, photo reviews
- ✅ **Interactive Map** — Leaflet + OpenStreetMap (free!)
- ✅ **Advanced Search** — Filter by category, price, rating, location
- ✅ **Bookmark System** — Save favorite businesses

### Advanced Features
- ✅ **Image Upload** — Cloudinary integration (free tier)
- ✅ **Geolocation Search** — Find nearby businesses using coordinates
- ✅ **Rating Distribution** — Visual bar charts for reviews
- ✅ **Business Hours** — Open/closed status with real-time check
- ✅ **Business Owner Response** — Reply to reviews
- ✅ **Helpful Votes** — Mark reviews as helpful
- ✅ **Role-based Access** — User, Business Owner, Admin roles
- ✅ **Multi-step Business Form** — Guided form with 3 steps
- ✅ **Responsive Design** — Mobile-first, works on all devices
- ✅ **Skeleton Loading** — Smooth loading states
- ✅ **Rate Limiting** — API security
- ✅ **Input Validation** — Server-side with express-validator

---

## 🛠️ Tech Stack (All FREE)

| Layer | Technology | Cost |
|-------|-----------|------|
| **Frontend** | React 18 + Vite | Free |
| **Backend** | Node.js + Express | Free |
| **Database** | MongoDB Atlas | Free (512MB) |
| **Maps** | Leaflet + OpenStreetMap | Free |
| **Images** | Cloudinary | Free (25GB) |
| **Icons** | Lucide React | Free |
| **Auth** | JWT (jsonwebtoken) | Free |
| **Styling** | Custom CSS (no framework needed!) | Free |
| **Deploy Frontend** | Vercel | Free |
| **Deploy Backend** | Render | Free |

---

## 📁 Project Structure

```
yelp-clone/
├── backend/
│   ├── config/          # Database & Cloudinary config
│   ├── controllers/     # Route handlers (auth, business, review)
│   ├── middleware/       # Auth middleware (JWT verification)
│   ├── models/           # Mongoose schemas (User, Business, Review)
│   ├── routes/           # API route definitions
│   ├── seed/             # Sample data seeder
│   ├── server.js         # Express app entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── BusinessCard.jsx
│   │   │   ├── StarRating.jsx
│   │   │   ├── ReviewCard.jsx
│   │   │   ├── ReviewForm.jsx
│   │   │   └── MapView.jsx
│   │   ├── pages/         # Page components
│   │   │   ├── Home.jsx
│   │   │   ├── Search.jsx
│   │   │   ├── BusinessDetail.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── AddBusiness.jsx
│   │   │   └── Profile.jsx
│   │   ├── context/       # React context (AuthContext)
│   │   ├── services/      # API service layer
│   │   ├── App.jsx        # Route definitions
│   │   ├── main.jsx       # App entry point
│   │   └── index.css      # Complete stylesheet
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

---

## ⚡ Quick Start

### Prerequisites
- **Node.js** v18+ — [Download](https://nodejs.org/)
- **MongoDB Atlas** account (free) — [Sign up](https://www.mongodb.com/cloud/atlas)
- **Cloudinary** account (free) — [Sign up](https://cloudinary.com/)

### 1️⃣ Clone & Setup Backend

```bash
cd yelp-clone/backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, and Cloudinary keys

# Seed sample data (optional but recommended)
npm run seed

# Start backend server
npm run dev
```

### 2️⃣ Setup Frontend

```bash
cd yelp-clone/frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### 3️⃣ Open in Browser

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api/health

### Test Accounts (after seeding)
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | password123 |
| Business Owner | sarah@example.com | password123 |
| User | mike@example.com | password123 |

---

## 🌐 Free Deployment Guide

### Deploy Backend to Render (Free)
1. Go to [render.com](https://render.com/) and create a free account
2. Click **New > Web Service**
3. Connect your GitHub repository
4. Set root directory to `backend`
5. Build command: `npm install`
6. Start command: `node server.js`
7. Add environment variables from `.env`

### Deploy Frontend to Vercel (Free)
1. Go to [vercel.com](https://vercel.com/) and create a free account
2. Click **Import Project** from GitHub
3. Set root directory to `frontend`
4. Framework: Vite
5. Add environment variable: `VITE_API_URL` = your Render backend URL

---

## 📊 Database Setup (MongoDB Atlas)

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a **FREE** cluster (M0 Sandbox — 512MB)
3. Create a database user
4. Whitelist your IP (or 0.0.0.0/0 for development)
5. Get the connection string and add it to your `.env`

---

## 🔑 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create new account |
| POST | `/api/auth/login` | Login & get token |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |

### Businesses
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/businesses` | List (with search, filter, pagination) |
| GET | `/api/businesses/featured` | Featured businesses |
| GET | `/api/businesses/categories` | Category list with counts |
| GET | `/api/businesses/:slug` | Business details + reviews |
| POST | `/api/businesses` | Create business (auth) |
| PUT | `/api/businesses/:id` | Update business (owner) |
| DELETE | `/api/businesses/:id` | Delete business (owner) |
| POST | `/api/businesses/:id/bookmark` | Toggle bookmark (auth) |

### Reviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/reviews` | Create review (auth) |
| GET | `/api/reviews/business/:id` | Get business reviews |
| PUT | `/api/reviews/:id` | Update review (owner) |
| DELETE | `/api/reviews/:id` | Delete review (owner) |
| PUT | `/api/reviews/:id/helpful` | Toggle helpful (auth) |
| POST | `/api/reviews/:id/respond` | Owner response (business owner) |

---

## 🎓 For Your Diploma Presentation

### Key Technical Highlights to Mention:
1. **Full-Stack Architecture** — MERN stack with RESTful API
2. **Authentication & Authorization** — JWT + role-based access control
3. **Geospatial Queries** — MongoDB 2dsphere index for nearby search
4. **Cloud Integration** — Cloudinary for image management
5. **Security** — Helmet, CORS, rate limiting, input validation, bcrypt hashing
6. **Modern UI** — Responsive, accessible, smooth animations
7. **Interactive Maps** — OpenStreetMap integration (free alternative to Google Maps)
8. **Pagination & Filtering** — Efficient data handling
9. **Real-time Features** — Open/closed status, helpful votes

---

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

Built with ❤️ as a Diploma Final Year Project
