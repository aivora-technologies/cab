# RideCloud — White-Label Ride-Hailing & Taxi Management SaaS

A production-grade, multi-tenant, white-label ride-hailing and fleet management platform built with **Next.js (App Router, TypeScript, Tailwind CSS, PWA)**, **ASP.NET Core (.NET 10, Clean Architecture, MediatR CQRS, FluentValidation, SignalR)**, and **Microsoft SQL Server (EF Core)**.

## Architecture

- **`backend/`** — ASP.NET Core .NET 10 Clean Architecture solution (`CabSaaS.slnx`)
  - `CabSaaS.Domain`: Entities, Enums, Domain Exceptions, `FareCalculationService`
  - `CabSaaS.Application`: MediatR CQRS commands/queries, FluentValidation pipeline, Role/Permission matrix
  - `CabSaaS.Infrastructure`: `AppDbContext` with automatic multi-tenant (`ITenantScoped`) & soft-delete query filters, EF Core SQL Server migrations (`Persistence/Migrations`), JWT + refresh token rotation, OSRM routing with curved-polyline fallback, pluggable `IPaymentGateway`, rich `DatabaseSeeder`
  - `CabSaaS.API`: REST Controllers, `DispatchHub` (SignalR real-time ride & GPS updates), `TenantResolutionMiddleware`, Swagger/OpenAPI
  - `CabSaaS.UnitTests`: xUnit suite covering fare math, tenant isolation, ride OTP + driver ledger settlement, and SaaS onboarding
- **`frontend/`** — Mobile-First Next.js 15 PWA (`TypeScript`, `Tailwind v4`, `TanStack Query`, `Zustand`, `React Hook Form + Zod`, `Framer Motion`, `Leaflet`)
  - **Mobile App Mode & Web Mode Switcher**: Native-feel bottom navigation + bottom sheets + safe-area support, plus instant toggle to responsive Web Mode (persisted via `/api/auth/view-mode`)
  - **White-Label Theme Engine**: Live CSS variable injection (`--brand-primary`, `--brand-secondary`, `--brand-accent`) & per-tenant ride verticals
  - **All Role Experiences**: Passenger, Driver, Fleet Owner, Dispatcher, Tenant Admin, and Platform SuperAdmin
- **`infra/`** — Cloud-agnostic `Dockerfile.backend`, `Dockerfile.frontend`, `docker-compose.yml` (SQL Server 2022 + API + Web), and `.github/workflows/ci.yml`

## Quick Start (Local)

### 1. Backend (ASP.NET Core + SQL Server)
Ensure SQL Server / LocalDB is running (or update `ConnectionStrings:DefaultConnection` in `backend/src/CabSaaS.API/appsettings.json`).
```powershell
cd backend
dotnet run --project src/CabSaaS.API --urls "http://localhost:5150"
```
Swagger UI is available at `http://localhost:5150/swagger`.

### 2. Frontend (Next.js PWA)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000`.

### 3. Docker Compose (Full Stack + SQL Server 2022)
```bash
docker compose -f infra/docker-compose.yml up --build
```

## Pre-Seeded White-Label Demo Accounts (Password: `Demo@1234`)

| Role | Tenant | Email |
| --- | --- | --- |
| Passenger | `velox` (San Francisco) | `rider@velox.cab` |
| Driver | `velox` | `driver@velox.cab` |
| Dispatcher | `velox` | `dispatch@velox.cab` |
| Fleet Owner | `velox` | `fleet@velox.cab` |
| Tenant Admin | `velox` | `admin@velox.cab` |
| Luxury Admin | `aurum` (New York) | `admin@aurum.cab` |
| Platform SuperAdmin | Platform | `superadmin@ridecloud.io` |
