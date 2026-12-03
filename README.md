# Event Management System

A full-stack, cloud-native event discovery, creation, and ticket booking platform engineered with **.NET 8 (ASP.NET Core Web API)** using **Clean Architecture**, a **React (Vite)** single-page application frontend, and **Microsoft Azure** cloud infrastructure.

## Live Deployment

* **Frontend Application (Azure Static Web Apps):** <https://polite-sky-041ef2800.4.azurestaticapps.net>

* **Backend REST API (Azure App Service):** <https://api-eventmgmt-nishant-eqc5fsd4h3fqamhs.centralindia-01.azurewebsites.net/api/events>

* **Source Repository:** <https://github.com/nishant05gaurav/Capstone-EventManagementSystem>

> **Cold-Start Note:** The backend persists data in an **Azure SQL Serverless** database (`EventManagementDb`) that automatically pauses during periods of inactivity to optimize resource usage. The first request after an idle window may take **20–30 seconds** while the database resumes; subsequent requests respond in milliseconds.

## System Architecture

The solution enforces **Clean Architecture** principles on the backend to isolate domain logic from database persistence and HTTP transport concerns, paired with an independently deployed React SPA frontend:

```text
+-----------------------------------------------------------------------+
|                        Client Browser (React SPA)                     |
|         Hosted on Azure Static Web Apps (Global Edge / CDN)           |
+-----------------------------------+-----------------------------------+
                                    |
                          HTTPS / REST (JSON + JWT)
                       CORS Authorized Origin Policy
                                    |
                                    v
+-----------------------------------------------------------------------+
|                 ASP.NET Core 8 Web API (Linux App Service)            |
|  +-----------------------------------------------------------------+  |
|  | EventManagement.API   : Controllers, JWT Auth, CORS, Middleware |  |
|  +-----------------------------------------------------------------+  |
|  | EventManagement.Core  : Domain Entities, Interfaces, DTOs       |  |
|  +-----------------------------------------------------------------+  |
|  | EventManagement.Infra : EF Core DbContext, Repositories         |  |
|  +-----------------------------------------------------------------+  |
+-----------------------------------+-----------------------------------+
                                    |
                         TDS / Encrypted Connection
                                    |
                                    v
+-----------------------------------------------------------------------+
|                    Azure SQL Database (Serverless)                    |
|                          EventManagementDb                            |
+-----------------------------------------------------------------------+
```

## Project Structure

```text
Capstone-EventManagementSystem/
├── .github/
│   └── workflows/
│       ├── ci-cd.yml                                      # Automated .NET build/test & React build verification
│       ├── main_api-eventmgmt-nishant.yml                 # CD pipeline -> Azure App Service (Linux)
│       └── azure-static-web-apps-*.yml                    # CD pipeline -> Azure Static Web Apps
├── src/
│   ├── EventManagement.Core/                              # Enterprise & application business rules
│   │   ├── Entities/                                      # User, Event, Booking domain models
│   │   ├── DTOs/                                          # Request/Response data transfer objects
│   │   └── Interfaces/                                    # Repository and service abstractions
│   ├── EventManagement.Infra/                             # Data access & external infrastructure
│   │   ├── Data/                                          # EF Core ApplicationDbContext & configurations
│   │   └── Repositories/                                  # Concrete EF Core repository implementations
│   ├── EventManagement.API/                               # Presentation & REST API layer
│   │   ├── Controllers/                                   # AuthController, EventsController, BookingsController
│   │   ├── Program.cs                                     # DI container, JWT setup, CORS, auto-migration
│   │   └── appsettings.json                               # Base configuration
│   └── event-management-ui/                               # React + Vite frontend application
│       ├── public/
│       │   └── staticwebapp.config.json                   # Azure SWA SPA navigation fallback rules
│       ├── src/
│       │   ├── services/
│       │   │   └── api.js                                 # Centralized API client & JWT header attachment
│       │   ├── pages/                                     # Login, Register, Dashboard, Event views
│       │   └── components/                                # Reusable UI components
│       └── package.json
├── tests/                                                 # Automated xUnit / backend unit tests
└── EventManagementSystem.sln                              # .NET solution file
```

## Core Features

### 1. Role-Based Authentication & Authorization

* Stateless **JWT (JSON Web Token)** authentication (`Authorization: Bearer <token>`).

* Supports distinct user roles during registration:

  * **Organizer:** Can create, publish, and manage upcoming technical and cultural events.

  * **Participant:** Can explore available events, book tickets, and view personal booking history.

### 2. Event & Ticket Lifecycle Management

* Real-time event listing and capacity tracking backed by relational constraints in **Azure SQL**.

* End-to-end ticket reservation workflow (`Explore Events` $\rightarrow$ `Book Ticket` $\rightarrow$ `My Bookings`) with immediate state updates and database persistence.

### 3. Cloud-Native CI/CD & Production Hardening

* **Multi-Pipeline GitHub Actions:** Pushing to `main` triggers independent build, test, and deployment pipelines for the backend API and frontend SPA.

* **SPA Routing Fallback:** Configured `staticwebapp.config.json` with `navigationFallback` rewriting client-side routes (`/login`, `/register`, `/dashboard`) to `/index.html` to prevent `404` errors on direct URL access or browser refreshes.

* **Strict CORS & Secret Management:** Connection strings (`SQLAzure`) and signing keys (`JwtSettings__Secret`) are injected via Azure App Service environment variables rather than committed to source control.

## Technology Stack

| Layer | Technologies |
| ----- | ----- |
| **Backend** | C#, .NET 8, ASP.NET Core Web API, Entity Framework Core, JWT Bearer Authentication |
| **Frontend** | React, Vite, JavaScript (ES6+), React Router, CSS3 |
| **Database** | Azure SQL Database (Serverless Tier), SQLite (Local Development fallback) |
| **Cloud Hosting** | Azure App Service (Linux, .NET 8 Runtime), Azure Static Web Apps |
| **CI/CD & DevOps** | GitHub Actions, Azure Publish Profiles, Azure SWA Deployment Tokens |

## API Endpoints Overview

| Method | Endpoint | Access | Description |
| ----- | ----- | ----- | ----- |
| `POST` | `/api/auth/register` | Public | Register a new `Organizer` or `Participant` account |
| `POST` | `/api/auth/login` | Public | Authenticate credentials and receive a signed JWT token |
| `GET` | `/api/events` | Public / Auth | Retrieve all upcoming technical and cultural events |
| `POST` | `/api/events` | Organizer | Create and publish a new event |
| `POST` | `/api/bookings` | Participant | Book a ticket for a specific event |
| `GET` | `/api/bookings/my` | Participant | Retrieve all bookings for the authenticated user |

## Local Development Setup

### Prerequisites

* [.NET 8.0 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)

* [Node.js 20 LTS+](https://nodejs.org/)

* Git

### 1. Clone the Repository

```bash
git clone https://github.com/nishant05gaurav/Capstone-EventManagementSystem.git
cd Capstone-EventManagementSystem
```

### 2. Configure & Run the Backend API

1. Navigate to the API project directory:

   ```bash
   cd src/EventManagement.API
   ```

2. Verify `appsettings.Development.json` contains a local connection string and a JWT secret key (at least 32 characters):

   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "Data Source=eventmanagement.db"
     },
     "JwtSettings": {
       "Secret": "YourLocalDevelopmentSuperSecretKeyAtLeast32Chars!"
     }
   }
   ```

3. Restore dependencies, apply migrations, and start the API:

   ```bash
   dotnet restore
   dotnet run
   ```

   The API will start locally (typically on `http://localhost:5000` or `https://localhost:7001`).

### 3. Configure & Run the React Frontend

1. Open a new terminal and navigate to the UI directory:

   ```bash
   cd src/event-management-ui
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. *(Optional for local API testing)* Point `API_BASE_URL` in `src/services/api.js` to your local backend URL (`http://localhost:5000/api`), or leave it pointed at the live Azure App Service endpoint.

4. Start the Vite development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:5173` in your browser.

## Running Automated Tests

To execute the backend unit test suite from the root solution directory:

```bash
dotnet test --configuration Release --verbosity normal
```

## Cloud Deployment Summary (Azure)

1. **Azure SQL Database (`EventManagementDb`):** Provisioned on the Serverless free-offer tier with firewall rules allowing Azure services to connect.

2. **Azure App Service (`api-eventmgmt-nishant`):** Configured on Linux running `.NET 8.0` with startup command `dotnet EventManagement.API.dll`, environment variables (`DefaultConnection`, `JwtSettings__Secret`), and CORS restricted to the Static Web App origin.

3. **Azure Static Web Apps (`ui-eventmgmt-nishant`):** Linked to `main` branch targeting `/src/event-management-ui` with Vite build output `dist` and `staticwebapp.config.json` fallback routing.

## Author

**Nishant Gaurav**

* GitHub: [@nishant05gaurav](https://github.com/nishant05gaurav)