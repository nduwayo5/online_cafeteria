# Online Cafeteria Menu & Ordering System

This is a web-based application designed to improve the efficiency of food ordering and menu management in school or college cafeterias.

## Prerequisites

- **Java 17** or higher.
- **MySQL Server** (running on localhost:3306).
- **Gradle** (included via wrapper).

## Getting Started

### 1. Database Setup
The application is configured to connect to a MySQL database named `cafeteria_db`.
- Ensure MySQL is running.
- The system will attempt to create the database automatically if it doesn't exist (`createDatabaseIfNotExist=true`).
- Connection details are in `src/main/resources/application.properties`.

### 2. Running the Application
You can run the application using the Gradle wrapper:

```bash
./gradlew bootRun
```

Or if you are using an IDE (like IntelliJ or VS Code), you can run the `DemoApplication` class.

### 3. API Endpoints
Once running, the API will be available at `http://localhost:8080`.

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`
- **Menu**: `GET /api/menu`, `POST /api/menu`
- **Orders**: `POST /api/orders`, `GET /api/orders`

## Project Status
Currently in **Phase 6: Core API Development**.
- [x] Basic Architecture
- [x] Database Schema & Entities
- [x] Repository Layer
- [x] Business Logic (Services)
- [x] REST Controllers (CRUD)
