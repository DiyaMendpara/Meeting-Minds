# 🤝 Meeting Minds

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![NestJS](https://img.shields.io/badge/nestjs-%23E0234E.svg?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-%234ea94b.svg?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

> 🌐 **[Live Site](http://13.60.85.58)** | Try the platform now!

**Meeting Minds** is a modern, AI-powered workspace collaboration platform designed to streamline meeting workflows, automate task extraction, and enhance team productivity through intelligent analytics and real-time communication.

---

## ✨ Key Features

- 🤖 **AI Task Extraction**: Automatically extract actionable tasks from meeting notes using Groq AI.
- 📊 **Dynamic Leaderboards**: Track employee performance and contributions with a gamified leaderboard.
- ⚡ **Real-time Collaboration**: Seamless real-time updates and notifications powered by Socket.io.
- 📈 **Advanced Analytics**: Visualize team progress and meeting efficiency with interactive Recharts.
- 🔐 **Secure Authentication**: Robust security with JWT-based authentication and Google OAuth integration.
- 📂 **Document Processing**: Support for uploading and parsing PDF and DOCX files.
- 📱 **Premium UI/UX**: A high-density, responsive interface built with Tailwind CSS 4, Framer Motion, and Radix UI.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 + Vite
- **Styling**: Tailwind CSS 4 + Framer Motion (Animations)
- **UI Components**: Radix UI + Lucide React (Icons)
- **State/Data**: Axios + React Router
- **Visualization**: Recharts

### Backend
- **Framework**: NestJS (Node.js)
- **Database**: MongoDB (via Mongoose)
- **AI Engine**: Groq SDK (Llama 3 / Mixtral)
- **Communication**: Socket.io
- **Security**: Passport.js + JWT
- **Email**: Nodemailer (SMTP)

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (Local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/DiyaMendpara/Meeting-Minds.git
   cd Meeting-Minds
   ```

2. **Setup Backend:**
   ```bash
   cd backend
   npm install
   # Copy .env.example to .env and fill in the details
   cp .env.example .env
   npm run start:dev
   ```

3. **Setup Frontend:**
   ```bash
   cd ../frontend/meeting-minds
   npm install
   # Create a .env file based on the environment variables section below
   npm run dev
   ```

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)
| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 3000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for JWT tokens |
| `GROQ_API_KEY` | API key from Groq Console |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret |
| `SMTP_HOST` | SMTP server for emails |

### Frontend (`frontend/meeting-minds/.env`)
| Variable | Description |
|----------|-------------|
| `VITE_API_BASE_URL` | Base URL for the backend API |
| `VITE_GOOGLE_RECAPTCHA_SITE_KEY` | Site key for Google reCAPTCHA v2 |

---

## 📂 Project Structure

```text
meeting-minds/
├── backend/                # NestJS Server
│   ├── src/                # Core logic, modules, services
│   ├── test/               # Unit and E2E tests
│   └── .env.example        # Backend environment template
├── frontend/
│   └── meeting-minds/      # Vite + React Client
│       ├── src/            # Components, Hooks, Pages
│       ├── public/         # Static assets
│       └── tailwind.config.js
└── README.md               # Main Documentation
```

---

## 🛡️ License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Contributors

- **Diya Mendpara** - *Initial work* - [GitHub](https://github.com/DiyaMendpara)

---

<p align="center">Made with ❤️ for better meetings.</p>
