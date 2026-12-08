# GigConnect – Connect. Book. Get Things Done.

GigConnect is a full-stack service marketplace platform that connects customers with skilled service professionals. Customers can discover workers, explore their profiles, and book services, while workers can manage their profiles and booking requests.

The platform also provides an admin dashboard to manage users, workers, bookings, reviews, and worker verification.

## 🌐 Live Demo
- **Hosted link:**https://gig-connect-green.vercel.app/
- **Frontend:** https://gig-connect-green.vercel.app
- **Backend:** https://gigconnect-64yr.onrender.com
- **GitHub Repository:** https://github.com/Atharva-J04/GigConnect

## ✨ Features

### 👤 Customer
- User registration and login
- Browse available service professionals
- Search and filter workers by category and city
- View worker profiles and details
- Book services
- Track booking status
- Cancel bookings
- Submit reviews after completed bookings

### 🛠️ Worker
- Worker registration and login
- Create and update professional profiles
- Manage service categories and availability
- Upload verification documents
- Accept or reject booking requests
- Mark accepted bookings as completed
- View booking details and reviews

### 🔐 Admin
- Admin authentication
- Dashboard with platform statistics
- Manage customers and workers
- Manage bookings and reviews
- Verify worker documents
- Manage service categories
- Prevent deletion of categories linked to existing workers

## 🧰 Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend UI |
| Vite | Frontend development and build |
| JavaScript | Application logic |
| CSS3 | Styling and responsive UI |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB Atlas | Cloud database |
| Mongoose | MongoDB object modeling |
| JWT | Authentication |
| bcrypt | Password hashing |
| ImageKit | Image and document uploads |
| Axios | API communication |
| Vercel | Frontend deployment |
| Render | Backend deployment |

## 📂 Project Structure

```text
GigConnect/
│
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   └── services/
│
├── routes/
├── db/
│
├── frontend/
│   └── frontend/
│       ├── public/
│       └── src/
│           ├── assets/
│           ├── components/
│           ├── pages/
│           ├── services/
│           ├── App.jsx
│           ├── main.jsx
│           └── index.css
│
├── app.js
├── server.js
├── createAdmin.js
├── package.json
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Atharva-J04/GigConnect.git
```

```bash
cd GigConnect
```

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root directory.

```env
PORT=3000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint

ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password

FRONTEND_URL=http://localhost:5173
```

Replace the placeholder values with your own credentials.

**Important:** Never commit your `.env` file or expose your database credentials, JWT secret, or private API keys.

### 4. Start the Backend

```bash
npm start
```

Backend runs at:

```text
http://localhost:3000
```

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd frontend/frontend
```

```bash
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## 🔑 Authentication and Authorization

GigConnect supports three user roles:

- **Customer:** Can browse workers and book services.
- **Worker:** Can manage their professional profile and bookings.
- **Admin:** Can manage and monitor the platform.

JWT-based authentication is used to authenticate users, while role-based authorization restricts access to protected resources.

Passwords are hashed using bcrypt before being stored in the database.

## ☁️ Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas
- **Media Storage:** ImageKit

The frontend communicates with the deployed backend through an environment-based API URL.

## 🎯 Project Objective

The main objective of GigConnect is to provide a centralized platform where customers can easily find and book service professionals.

It simplifies the process of discovering workers, managing service requests, and maintaining trust through reviews and worker verification.

## 👨‍💻 Developer

**Atharva**

B.Tech – Artificial Intelligence and Machine Learning

GitHub: [Atharva-J04](https://github.com/Atharva-J04)

---

*GigConnect – Connecting people with the right professionals.*
