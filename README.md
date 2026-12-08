# RoomEase – Room Management and Booking System

RoomEase is a web-based Room Management and Booking System designed to simplify the process of managing meeting rooms and handling reservations. It provides separate interfaces for administrators and members, allowing organizations to manage rooms, book meeting spaces, and track reservations efficiently.

The application offers a centralized platform for room management with a clean, responsive interface and real-time communication with a backend API.

## 🌐 Live Demo

- **Frontend:** https://room-management-system-nu.vercel.app/
- **Backend:** https://roomease-backend-wjea.onrender.com
- **GitHub Repository:** https://github.com/DisguisedFire20/Room-Management-System

## ✨ Features

### 👨‍💼 Admin Features
- Secure Admin Login.
- View dashboard statistics.
- Add and manage meeting rooms.
- View all available meeting rooms.
- Edit room information.
- Delete meeting rooms.
- View all member bookings.
- Search bookings using relevant details.
- Filter bookings based on their status.
- Confirm pending reservations.
- Cancel reservations.
- Mark confirmed bookings as completed.

### 👤 Member Features
- Secure Member Registration and Login.
- Browse available meeting rooms.
- View room details, including capacity, location, facilities, and price.
- Book meeting rooms by selecting a date and time.
- View personal booking history.
- Track reservation status.
- Cancel existing reservations.

### 🎨 User Interface
- Clean and professional dashboard.
- Separate Admin and Member experiences.
- Responsive page layouts.
- Booking summary cards.
- Search and filtering functionality.
- Booking status indicators.
- User-friendly forms and navigation.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend development and build tool |
| CSS3 | Styling and responsive layouts |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modelling |
| JWT | Authentication |
| bcrypt | Password hashing |
| Git & GitHub | Version control |
| Vercel | Frontend deployment |
| Render | Backend deployment |

## 📂 Project Structure

```text
Room-Management-System/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Dashboard.css
│   │   ├── BookRoom.jsx
│   │   ├── MyBookings.jsx
│   │   ├── AllBookings.jsx
│   │   ├── AllBookings.css
│   │   └── ...
│   │
│   ├── .env
│   ├── package.json
│   └── index.html
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   ├── .env
│   └── package.json
│
└── README.md
```

*Note: This structure highlights the main project folders and files; additional files may be present.*

## ⚙️ Installation and Setup

Follow these steps to run RoomEase locally.

### 1. Clone the Repository

```bash
git clone https://github.com/DisguisedFire20/Room-Management-System.git
```

### 2. Navigate to the Project

```bash
cd Room-Management-System
```

### 3. Set Up the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend server:

```bash
npm start
```

### 4. Set Up the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

### 5. Open the Application

Visit:

```text
http://localhost:5173
```

The RoomEase application should now be running locally.

## 🔐 Environment Variables

### Backend

| Variable | Description |
|---|---|
| PORT | Backend server port |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret used for JWT authentication |

### Frontend

| Variable | Description |
|---|---|
| VITE_API_URL | Backend API base URL |

**Important:** Never upload `.env` files containing credentials or secrets to GitHub. Add them to `.gitignore`.

## 🔗 API Overview

The backend provides REST API endpoints for authentication, room management, and booking management.

| Module | Purpose |
|---|---|
| Authentication | Registration and login |
| Rooms | Create, retrieve, update, and delete rooms |
| Bookings | Create and retrieve reservations |
| Booking Management | Update booking status and cancel reservations |

API base URL:

```text
https://roomease-backend-wjea.onrender.com/api
```

## 🚀 Deployment

RoomEase is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

The frontend communicates with the deployed backend through the `VITE_API_URL` environment variable.

## 🔮 Future Enhancements

The following features are planned to improve the system further:

- Calendar-based room booking.
- Prevention of overlapping reservations.
- Email and in-app notifications.
- Advanced Admin analytics and reports.
- Room images and detailed facility information.
- User profile management.
- Export booking reports in PDF and Excel formats.
- Enhanced mobile responsiveness.

## 🎯 Project Objective

The main objective of RoomEase is to digitize and simplify meeting room management by providing an organized, accessible, and efficient booking platform.

It aims to reduce manual reservation work, improve room utilization, and provide administrators with better control over workspace resources.

## 👨‍💻 Developer

**Developed as a Professional Training Project.**

GitHub: https://github.com/DisguisedFire20

---

⭐ If you find this project useful, consider giving the repository a star!
