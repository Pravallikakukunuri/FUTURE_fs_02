# ⚡ LeadFlow — Client Lead Management System (Mini CRM)

> Internship Task 2 | Built with Node.js + Express + MySQL + Vanilla JS

---

## 📸 Features

| Feature | Details |
|---|---|
| 🔐 Secure Admin Login | Session-based auth with bcrypt password hashing |
| 📋 Lead Listing | Name, email, phone, source, status, timestamps |
| ✏️ Full CRUD | Create, read, update, delete leads |
| 🔄 Status Updates | new → contacted → converted / lost (inline quick-select) |
| 📝 Notes & Follow-ups | Rich notes field per lead |
| 📊 Dashboard Stats | Total, by-status, this-month counters |
| 🔍 Search & Filter | Live search + status filter tabs |
| 📱 Responsive | Works on desktop and mobile |

---

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js + Express.js
- **Database**: MySQL (via `mysql2` driver)
- **Auth**: express-session + bcryptjs
- **Deploy**: Render (backend) + PlanetScale/Railway (MySQL)

---

## 🚀 Local Setup

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/leadflow-crm.git
cd leadflow-crm
```

### 2. Install dependencies
```bash
cd backend
npm install
```

### 3. Set up MySQL database
```bash
# Log into MySQL
mysql -u root -p

# Run the schema file
source /path/to/backend/schema.sql
# OR:
mysql -u root -p < backend/schema.sql
```

### 4. Configure environment
```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials
```

**.env file:**
```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=mini_crm
SESSION_SECRET=any-long-random-string
```

### 5. Start the server
```bash
cd backend
npm start
# Visit http://localhost:3000
```

**Default Login:**
- Username: `admin`
- Password: `Admin@1234`

> ⚠️ Change this password in production! Update the hash in `schema.sql`.

---

## 🌐 Deploy to Render (Free)

### MySQL Database — Use Railway or PlanetScale

1. Go to [railway.app](https://railway.app) → New Project → MySQL
2. Copy the connection string values (host, user, password, database)

### Backend — Render Web Service

1. Push your code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Settings:
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `node backend/server.js`
   - **Root Directory**: `.` (the repo root)
5. Add Environment Variables:
   ```
   DB_HOST=your-railway-host
   DB_USER=your-db-user
   DB_PASSWORD=your-db-password
   DB_NAME=railway
   SESSION_SECRET=a-very-long-random-secret
   NODE_ENV=production
   PORT=3000
   ```
6. Deploy! ✅

The frontend is served by Express from the `/frontend` folder — no separate hosting needed.

---

## 📁 Project Structure

```
leadflow-crm/
├── backend/
│   ├── config/
│   │   └── db.js           # MySQL connection pool
│   ├── middleware/
│   │   └── auth.js         # Session auth guard
│   ├── routes/
│   │   ├── auth.js         # Login / logout / me
│   │   └── leads.js        # Full CRUD + stats
│   ├── server.js           # Express app entry point
│   ├── schema.sql          # DB schema + seed data
│   ├── .env.example        # Environment variable template
│   └── package.json
├── frontend/
│   ├── css/
│   │   └── style.css       # All styles
│   ├── js/
│   │   └── app.js          # All frontend logic
│   └── index.html          # Single-page app
├── .gitignore
├── package.json
└── README.md
```

---

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/login` | ❌ | Login |
| POST | `/api/auth/logout` | ✅ | Logout |
| GET | `/api/auth/me` | ❌ | Session check |
| GET | `/api/leads` | ✅ | List all leads (with ?status= & ?search=) |
| GET | `/api/leads/:id` | ✅ | Get single lead |
| POST | `/api/leads` | ✅ | Create lead |
| PUT | `/api/leads/:id` | ✅ | Update lead |
| PATCH | `/api/leads/:id/status` | ✅ | Update status only |
| DELETE | `/api/leads/:id` | ✅ | Delete lead |
| GET | `/api/leads/stats/summary` | ✅ | Dashboard stats |

---

## 🎓 Skills Demonstrated

- ✅ CRUD operations (Create, Read, Update, Delete)
- ✅ REST API design with Express.js
- ✅ MySQL database management with connection pooling
- ✅ Session-based authentication & password hashing
- ✅ Business workflow (lead status pipeline)
- ✅ Frontend-backend integration (fetch API, CORS)
- ✅ Production deployment (Render + Railway)

---

## 👤 Author

Built for internship Task 2 — Client Lead Management System (Mini CRM)
