# NorthStar - Personal Expense Tracker

A Wealthsimple-inspired personal expense tracker with a clean, minimal design.

## Tech Stack

### Backend
- Java 17, Spring Boot 3.2.x
- Spring Security 6 with JWT
- Spring Data JPA, MySQL 8
- OpenPDF for reports

### Frontend
- React 18, TypeScript 5, Vite 5
- Tailwind CSS 3, shadcn/ui
- React Query, Zustand
- Chart.js, Framer Motion

## Quick Start

### Prerequisites
- Java 17+
- Node.js 18+
- Docker & Docker Compose

### Development

```bash
# 1. Start MySQL
docker-compose up -d

# 2. Start Backend (Terminal 1)
cd backend
./mvnw spring-boot:run

# 3. Start Frontend (Terminal 2)
cd frontend
npm install
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:8080

### Production Build

```bash
# Build frontend
cd frontend
npm run build

# Build backend JAR
cd ../backend
./mvnw clean package -DskipTests

# Run
java -jar target/outlay-backend-1.0.0.jar
```

## Features

- User authentication (JWT)
- Transaction tracking (income/expense)
- Custom categories with emojis
- Monthly budgets with progress tracking
- Dashboard with charts
- Reports with PDF export
