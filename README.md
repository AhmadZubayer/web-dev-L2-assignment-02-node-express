# DevPulse - Internal Tech Issue & Feature Tracker
This repository contains the soucr code of DevPulse Backend Express Server. 
DevPulse is a collaborative platform for software teams to report bugs, suggest features, and coordinate resolutions.

## Live URL
[DevPulse Live Tracker](https://devpulse-express-server-a02.vercel.app/) *(https://devpulse-express-server-a02.vercel.app/)*

## Tech Stack
- **Runtime**: Node.js 
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL (NeonDB)
- **Security**: bcrypt, jsonwebtoken

## Folder Structure
```
└── src
    ├── config
    │   └── config.ts
    ├── db
    │   └── db.ts
    ├── middlewares
    │   ├── auth.ts
    │   ├── globalErrorHandler.ts
    │   ├── index.d.ts
    │   └── verifyRole.ts
    ├── modules
    │   ├── auth
    │   │   ├── auth.controller.ts
    │   │   ├── auth.interface.ts
    │   │   ├── auth.route.ts
    │   │   ├── auth.service.ts
    │   │   └── auth.utils.ts
    │   └── issues
    │       ├── issue.controller.ts
    │       ├── issue.interface.ts
    │       ├── issue.route.ts
    │       └── issue.service.ts
    ├── types
    │   ├── issueStatus.constant.ts
    │   ├── issueType.constant.ts
    │   ├── response.type.ts
    │   └── roles.constant.ts
    ├── utils
    │   ├── AppError.ts
    │   └── sendResponse.ts
    ├── app.ts
    └── server.ts
```

## Features
- **User Authentication**: Secure signup, login, and JWT-based authentication.
- **Role-Based Access Control**:
  - **Contributor**: Register, login, create issues, view all issues, and edit own open issues.
  - **Maintainer**: Full access to edit any issue, delete any issue, and change workflow status.
- **Issue Management**: Create, read, update, and delete issues with optional filtering and sorting.

## Entities: Contributor & Maintainer
Contributor can POST and UPDATE(PATCH) his own issue.
Maintainer can UPDATE(PATCH) and DELETE any issue.
Anyone can view all issues (PUBLIC).


## Database Schema

### 1. `users` Table
- `id`: Auto-incrementing unique identifier
- `name`: Display name of the user
- `email`: Unique login address
- `password`: Hashed password string
- `role`: Access level (`contributor` or `maintainer`)
- `created_at` / `updated_at`: Automatically managed timestamps

### 2. `issues` Table
- `id`: Auto-incrementing unique identifier
- `title`: Short descriptive headline
- `description`: Detailed explanation
- `type`: Issue category (`bug` or `feature_request`)
- `status`: Workflow state (`open`, `in_progress`, or `resolved`)
- `reporter_id`: References the user who submitted the issue
- `created_at` / `updated_at`: Automatically managed timestamps

## Setup Steps
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure your environment variables in a `.env` file in the root directory:
   ```env
   PORT=5000
   CONNECTION_STRING=postgres://user:password@localhost:5432/db_name
   JWT_SECRET=your_access_secret
   REFRESH_SECRET=your_refresh_secret
   ```
4. Start the local development server:
   ```bash
   npm run dev
   ```

## API Endpoints List

### Authentication Module
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Authenticate user and receive JWT

### Issues Module
- `POST /api/issues` - Create a new issue (Authenticated)
- `GET /api/issues` - Retrieve all issues (Public, query params: `sort`, `type`, `status`)
- `GET /api/issues/:id` - Retrieve a single issue (Public)
- `PATCH /api/issues/:id` - Update an issue (Authenticated, Owner/Maintainer)
- `DELETE /api/issues/:id` - Delete an issue (Authenticated, Maintainer only)
