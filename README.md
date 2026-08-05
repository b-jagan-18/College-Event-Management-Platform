# 🎓 College Event Management Platform

A **production-ready backend** built with **FastAPI** for managing college events.

The platform enables organizers to create and manage events while allowing students to register for events, receive QR-code based tickets, download PDF tickets, and securely check in during events.

The backend also provides **JWT Authentication**, **Role-Based Access Control (RBAC)**, dashboards, email notifications, participant exports, and an administrative panel.

---

# 🚀 Features

## 🔐 Authentication & Authorization

- JWT Authentication
- Secure Password Hashing (bcrypt)
- User Registration & Login
- OAuth2 Password Flow
- Role-Based Access Control (RBAC)

### Supported Roles

- 👨‍🎓 Student
- 🎤 Organizer
- 👨‍💼 Admin

---

## 📅 Event Management

- Create Events
- Update Events
- Delete Events
- View Event Details
- Upload Event Posters
- Event Categories
- Registration Deadline
- Event Capacity Management
- Search Events
- Pagination
- Sorting
- Filtering

---

## 🎟 Event Registration

Students can

- Register for Events
- Cancel Registration
- View Registered Events
- Prevent Duplicate Registrations
- Capacity Validation
- Registration Deadline Validation

---

## 🎫 Smart Ticket Generation

Every successful registration automatically generates

- Unique Ticket ID
- QR Code
- PDF Ticket

Each ticket contains

- Student Name
- Event Details
- Ticket ID
- QR Code

---

## 📧 Email Notifications

Automatic emails include

- Welcome Email
- Registration Confirmation
- Ticket Email
- PDF Ticket Attachment

SMTP integration using Gmail.

---

## 📱 QR Code Check-In

Organizers can

- Scan Ticket QR Codes
- Validate Tickets
- Prevent Duplicate Check-ins
- Mark Student Attendance

---

## 📊 Organizer Dashboard

View

- Total Events
- Upcoming Events
- Completed Events
- Total Registrations
- Average Fill Rate
- Occupancy Percentage
- Remaining Seats

---

## 👨‍💼 Admin Panel

Admin Features

- View All Users
- Update User Roles
- Platform Statistics
- Organizer Management

---

## 📤 Participant Export

Export participant details as CSV.

Includes

- Student Name
- Email
- Ticket ID
- Registration Time
- Check-In Status

---

## 📂 File Uploads

Supports

- Event Posters
- QR Codes
- PDF Tickets

---

# 🛠 Tech Stack

## Backend

- FastAPI
- Python 3.12

## Database

- PostgreSQL
- SQLAlchemy ORM
- Alembic

## Authentication

- JWT
- OAuth2
- Passlib (bcrypt)

## File Generation

- ReportLab
- qrcode
- Pillow

## Email

- SMTP
- Gmail App Password

## Deployment

- Docker (Configured)
- Render (Planned)

## Other Libraries

- Pydantic
- Uvicorn

---

# 📊 System Design

The following diagram illustrates the complete backend architecture, including

- System Architecture
- Entity Relationship (ER) Diagram
- Registration & Ticket Generation Flow
- API Request Flow

![System Design](docs/architecture_and_er_diagram.png)

---

# 📂 Project Structure

```text
College-Event-Management-Platform/

│
├── alembic/
│
├── app/
│   ├── auth/
│   ├── core/
│   ├── database/
│   ├── models/
│   ├── routes/
│   ├── schemas/
│   ├── services/
│   ├── templates/
│   └── main.py
│
├── uploads/
│   ├── posters/
│   ├── profiles/
│   ├── qrcodes/
│   ├── tickets/
│   └── exports/
│
├── docs/
│   ├── architecture_and_er_diagram.png
│   └── screenshots/
│
├── requirements.txt
├── Dockerfile
├── docker-compose.yml
├── alembic.ini
├── .env.example
├── README.md
└── .gitignore
```

---

# 🚀 Installation

## Clone Repository

```bash
git clone https://github.com/b-jagan-18/College-Event-Management-Platform.git

cd College-Event-Management-Platform
```

---

## Create Virtual Environment

### Windows

```bash
python -m venv venv

venv\Scripts\activate
```

### Linux / macOS

```bash
python3 -m venv venv

source venv/bin/activate
```

---

## Install Dependencies

```bash
pip install -r requirements.txt
```

---

## Configure Environment

Create

```text
.env
```

using

```text
.env.example
```

---

## Apply Database Migrations

```bash
alembic upgrade head
```

---

## Run the Application

```bash
uvicorn app.main:app --reload
```

---

# 🐳 Docker

Docker configuration has been included.

Build

```bash
docker compose build
```

Run

```bash
docker compose up
```

---

# 📖 API Documentation

Swagger UI

```text
http://localhost:8000/docs
```

ReDoc

```text
http://localhost:8000/redoc
```

---

# 🔒 Security Features

- Password Hashing (bcrypt)
- JWT Authentication
- OAuth2 Authorization
- Role-Based Access Control
- Secure File Upload Validation
- Duplicate Registration Prevention
- Ticket Validation
- QR Verification
- Registration Deadline Validation

---

# 📸 Screenshots

Screenshots will be added after deployment.

Planned screenshots

- Swagger Documentation
- User Login
- Event Creation
- Event Listing
- Organizer Dashboard
- QR Ticket
- PDF Ticket
- Email Notification
- CSV Export

---

# 🛣 Roadmap

Future improvements

- Deploy on Render
- Docker Validation
- CI/CD Pipeline (GitHub Actions)
- Unit Testing
- Password Reset
- Email Verification
- Refresh Tokens
- Event Analytics
- Redis Caching
- Celery Background Tasks
- AWS S3 Storage
- Event Recommendation System
- Mobile Application Support

---

# 👨‍💻 Author

## Jagan Bevara

**B.Tech Engineering Science (2024–2028)**

**Indian Institute of Technology Hyderabad**

GitHub

**https://github.com/b-jagan-18**

---

# 🙏 Acknowledgements

Built using

- FastAPI
- PostgreSQL
- SQLAlchemy
- Alembic
- ReportLab
- qrcode
- Docker

---

# 📜 License

This project is licensed under the **MIT License**.

Feel free to fork, improve, and contribute.

---

## ⭐ Support

If you found this project helpful, please consider giving it a ⭐ on GitHub.

Contributions, suggestions, and feedback are always welcome.