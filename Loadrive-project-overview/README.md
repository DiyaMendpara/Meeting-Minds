# Loadrive CRM Backend

Welcome to the backend repository of **Loadrive CRM**, a progressive, domain-driven CRM and logistics management system designed for freight, booking, and transport orchestration. Built using the NestJS framework and MongoDB (Mongoose), this API serves as the backbone for managing transport pricing, quotation workflows, client and customer tracking, transporter dispatch, shift-based attendance, feedback collection, and overall system audits.

---

## Table of Contents
- [Project Overview](#project-overview)
- [Your Role (Backend Developer)](#your-role-backend-developer)
- [Tech Stack](#tech-stack)
- [System Architecture (High Level)](#system-architecture-high-level)
- [Features You Developed](#features-you-developed)
- [Challenges Solved](#challenges-solved)
- [API Design Approach](#api-design-approach)
- [MongoDB Aggregation Optimizations](#mongodb-aggregation-optimizations)
- [Learnings](#learnings)
- [Setup & Run Instructions](#setup--run-instructions)

---

## Project Overview
**Loadrive CRM Backend** is a highly structured RESTful API that handles complex shipping, quotation, and logistics workflows. The system manages the lifecycle of customer leads, drafts complex quotations based on transporter availability and distance-based pricing, auto-generates bookings upon quote acceptance, orchestrates transporter dispatches with auto-computed tracking numbers, tracks driver/staff shift attendance, logs analytical customer feedback, and resolves transporter/cargo disputes.

---

## Your Role (Backend Developer)
As the **Lead Backend Developer** on this project, your role encompassed:
1. **Architecting the Domain Modules:** Designed and built 17 modular domains in NestJS (Users, Bookings, Customers, Transporters, Quotations, Attendance, Feedback, etc.) using clean separation of concerns (Controllers, Services, Models/Schemas, and DTOs).
2. **Schema & Database Modeling:** Crafted scalable Mongoose schemas with indexes, nested properties (like cargo specifications, routes, and status history logs), and soft-delete mechanics (`is_deleted`).
3. **Optimizing Data Access:** Developed optimized Mongoose aggregations to support multi-faceted filtering, complex sorting on virtual/nested columns, and dashboard statistics in single-pass queries.
4. **Security & Guard Infrastructure:** Implemented JWT authentication and fine-grained, decorator-driven Role-Based Access Control (RBAC) to restrict resources dynamically based on permissions.
5. **Business Logic & Automation:** Engineered complex workflows like auto-converting quotations into bookings, generating business-rule-compliant tracking numbers, managing Proof of Delivery (POD) states, and executing post-delivery feedback loops.

---

## Tech Stack
The backend is built using a modern, scalable TypeScript stack:
- **Core Framework:** [NestJS (v11.x)](https://nestjs.com/) — utilized for dependency injection, controllers, guards, and module organization.
- **Database Layer:** [MongoDB](https://www.mongodb.com/) with [Mongoose (v8.x)](https://mongoosejs.com/) for document-relational mapping, validation schemas, and aggregation pipelines.
- **Authentication & Security:** [Passport.js](http://www.passportjs.org/) & [JWT (JSON Web Tokens)](https://jwt.io/) for secure session management and endpoint authorization.
- **Validation:** `class-validator` & `class-transformer` for strict, runtime incoming DTO validation.
- **Email Delivery:** SendGrid Mail API (`@sendgrid/mail`) & Nodemailer for automated customer notifications, invitation URLs, and reset links.
- **API Documentation:** [Swagger / OpenAPI](https://swagger.io/) setup globally for live-testing endpoints.
- **Runtime Environment:** Node.js (TypeScript compiled to ES2022/CommonJS).

---

## System Architecture (High Level)
The backend follows a layered, module-driven monolithic architecture with the following components:

* **Entry Point & Global Processing:** The main entry handles HTTP requests with global pipes that enforce implicit type conversions and reject unauthorized/non-whitelisted parameters.
* **Security Middleware:** A custom JWT Authentication Guard intercepts incoming requests, validates tokens from authorization headers, loads user records, and dynamically retrieves associated role permissions. A separate Role-Based Access Control guard verifies if users hold permissions mandated by route decorators.
* **Controller & Service Layers:** Controllers handle HTTP routing and DTO validation, while Services contain all business logic for complex workflows.
* **Database Management:** The database module manages the connection pool with DNS workarounds to ensure high-availability cloud cluster connections to MongoDB Atlas.

---

## Features You Developed
1. **Quotation Engine:** Translates cargo parameters, pickup/delivery specifications, and transporter pricing into structured quotations. Supports status tracking (`follow_up`, `booked`, `draft`).
2. **Automated Booking Workflow:** 
   - Accepts a finalized Quotation and auto-drafts separate Bookings per assigned transporter.
   - Dynamically generates tracking numbers (`TR-YYYY-XXXX`) prefixed with company name initials.
   - Enforces Proof of Delivery (POD) uploads before a booking can transition to `delivered`.
3. **Attendance & Shift Management:** Monitors working hours, checking-in/out stamps, and links users to specific shift configurations.
4. **Analytical Customer Feedback:** Calculates post-delivery survey metrics including Net Promoter Score (NPS) indicators (positive/neutral/negative ratings counters) and system averages in real-time.
5. **Dynamic RBAC (User & Role Module):** Allows granular user creation and invitation links. Roles can have custom permissions lists which are loaded dynamically during token validation.
6. **Master Data System:** Centralized registry for transit status, location types, teams, and shift schedules to avoid hardcoded status values.

---

## Challenges Solved
### 1. MongoDB SRV DNS Lookup Failures in Node.js
* **Challenge:** Intermittent DNS failures during container start/cold restarts when resolving MongoDB SRV records via the local cloud network DNS servers, preventing database connection.
* **Solution:** Explicitly set fallback nameservers using Node's core DNS library before bootstrap execution to force resolution through Google's public DNS servers.

### 2. Alphabetic & Type-Cast Sorting Across Populated Fields with Pagination
* **Challenge:** Default Mongoose queries cannot easily sort a parent document (e.g., Booking or Feedback) alphabetically by a populated child document's field (e.g., Customer.companyName) without performing in-memory sorting which breaks pagination limits.
* **Solution:** Designed hybrid aggregate pipelines that perform early lookup and unwind for sorting columns, evaluate sorting, apply skip and limit operations, and defer secondary entity lookups until after pagination.

### 3. Proof of Delivery (POD) Workflow & Dynamic Status Transitions
* **Challenge:** Ensuring status integrity by preventing bookings from transitioning to a "Delivered" state without a verified, uploaded PDF/image file path, and dynamically updating overall POD status indicators.
* **Solution:** Programmed database validation rules inside the booking service that check the new status name and file status, throw errors if requirements are unfulfilled, and auto-calculate POD status and status logs dynamically.

---

## API Design Approach
The backend adopts REST API best practices to ensure high developer experience and integration reliability:
* **Standardized JSON Response Shape:** Every response follows a consistent wrapper structure with message, data, and metadata fields including total count, pagination details, and page information.
* **Strict Payload Filtering:** Enforced by rejecting any unrecognized properties in incoming payloads to maintain strict validation rules.
* **Self-Documenting Swagger APIs:** Endpoints are decorated with OpenAPI attributes and authenticated using Bearer/JWT security schemes for interactive API documentation.

---

## MongoDB Aggregation Optimizations

You implemented key aggregation strategies to ensure sub-millisecond database responses even under heavy loads:

### 1. Late Joins (Post-Pagination Lookups)
Lookups for unrelated relational data (like transporters, quotations, users, and location types) are only executed after pagination stages have run. This prevents the database engine from joining and loading thousands of large related documents into RAM before sorting, dramatically improving query performance on paginated results.

### 2. Dual-Execution Pipeline Cloning (Single-Request Pagination Count)
To avoid issuing two separate network calls to MongoDB (one for total count and one for data), the matching pipeline is cloned to retrieve the pagination metadata total in a single round-trip.

### 3. Inline Accumulators for Dashboard Analytics
Dashboard metrics (positive, neutral, and negative customer counts) are calculated inside a single aggregation stage using conditional accumulator expressions, rather than launching individual queries for each metric.

### 4. Case-Insensitive Virtual String Sorting and Numeric Type Conversions
Users are sorted on calculated fields (like lowercase full names) or converted numeric fields dynamically during aggregation pipeline execution, enabling flexible sorting without additional database calls.

---

## Learnings
1. **Guards Precedence in NestJS:** Understanding how execution contexts resolve (Auth guards populate request user, RBAC permission guards evaluate permission arrays) allowed the setup of secure, zero-overhead routing blocks.
2. **Aggregations vs Populate:** Learned that while Mongoose `.populate()` is readable, complex multi-entity sorting and dynamic analytics require native MongoDB Aggregation pipelines to avoid server-side CPU blockages.
3. **Flexible Schemas with Hard Rules:** Designing schemas with mixed/flexible schemas (e.g., custom pricing structures) requires strict validator constraints to ensure schema changes do not crash runtime calculations.

---

## Setup & Run Instructions

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- MongoDB Instance (Local or Atlas)

### Installation
1. Install project dependencies using npm or yarn.

2. Configure Environment variables by creating a .env file in the root directory with the following values:
   - PORT: Server port (typically 3005)
   - MONGODB_URI: Your MongoDB connection string
   - JWT_SECRET: Your JWT secret token
   - PAGINATION_LIMIT: Default limit (typically 10)
   - BASE_URL: Base URL for the application

### Execution
- Run in development mode with watch enabled
- Compile and build production files
- Run in production mode with optimized settings

### API Swagger Documentation
Once the server is running, navigate to the API documentation endpoint to explore the interactive API documentation and test endpoints.
