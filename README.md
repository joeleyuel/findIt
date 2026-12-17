# FindIt – Lost and Found Item Reporting and Claim Management System

FindIt is a NestJS-based REST API that helps students report lost and found items, submit ownership claims, and receive notifications about claim updates.

The system includes JWT authentication, role-based access control, secure image uploads, real-time notifications, and AI-powered item category suggestions.

## 1. Project Objectives

FindIt aims to:

- Allow students to report lost and found items.
- Help students search and filter reported items.
- Allow students to submit claims for found items.
- Allow administrators to review, approve, or reject claims.
- Notify users about claim-related activities.
- Provide AI-assisted item category suggestions.
- Protect API endpoints using authentication, authorization, and input validation.

## 2. Technologies Used

| Technology | Purpose |
|---|---|
| NestJS | Backend framework |
| TypeScript | Programming language |
| Node.js | Runtime environment |
| JWT | Authentication |
| Passport.js | Authentication strategy |
| bcrypt | Password hashing |
| class-validator | Input validation |
| Helmet | HTTP security headers |
| NestJS Throttler | Rate limiting |
| Socket.IO | Real-time notifications |
| Sharp | Image processing |
| file-type | Image content verification |
| OpenAI API | AI category suggestions |
| Swagger | API documentation |
| Git and GitHub | Version control |

## 3. Project Architecture

The application is organized into five main feature modules.

### AuthModule
- Student registration.
- User login.
- JWT access token generation.
- Password hashing using bcrypt.
- Administrator account initialization.

### ItemsModule
- Create lost and found item reports.
- Retrieve item details.
- Search and filter items.
- Sort and paginate results.
- Retrieve items reported by the logged-in user.
- Upload and process item images.

### ClaimsModule
- Submit claims for found items.
- Prevent duplicate pending claims.
- Prevent users from claiming their own items.
- Allow administrators to approve or reject claims.
- Update item status after claim approval.

### NotificationsModule
- WebSocket notifications using Socket.IO.
- Notify administrators when new claims are submitted.
- Notify students when their claims are decided.
- Authenticate WebSocket connections using JWT.

### AiModule
- Suggest item categories based on descriptions.
- Integrate with the OpenAI API.
- Use timeout handling and fallback category suggestions when the AI provider is unavailable.
- AI suggestions do not make claim approval or rejection decisions.

## 4. Authentication and Authorization

FindIt uses JWT-based authentication.

- Passwords are hashed using bcrypt.
- Access tokens expire after 15 minutes.
- Protected endpoints require a Bearer token.
- Public registration creates student accounts.
- Administrator accounts are initialized using environment variables.
- Role-based authorization restricts administrative operations.

### User roles

| Role | Permissions |
|---|---|
| Student | Report items, view items, submit claims, view own claims |
| Admin | Review all claims, approve claims, reject claims |

## 5. API Endpoints

All REST API endpoints use the `/api` prefix.

### Authentication

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register a student | Public |
| POST | `/api/auth/login` | Login and receive JWT | Public |

### Items

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/items` | List, filter, sort, and paginate items | Authenticated |
| GET | `/api/items/mine` | Get the logged-in user's items | Authenticated |
| GET | `/api/items/:id` | Get item details | Authenticated |
| POST | `/api/items` | Create an item report | Authenticated |
| POST | `/api/items/:id/image` | Upload an item image | Item owner |

Supported item filters include:
- `type`: lost or found
- `keyword`: search item information
- `page`: page number
- `limit`: results per page
- `sortBy`: name or id
- `order`: asc or desc

Example:

`GET /api/items?type=found&page=1&limit=10&sortBy=name&order=asc`

### Claims

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/items/:itemId/claims` | Submit a claim | Authenticated |
| GET | `/api/items/:itemId/claims` | Get claims for an item | Admin |
| GET | `/api/claims/mine` | Get the user's claims | Authenticated |
| GET | `/api/claims` | Get all claims | Admin |
| PATCH | `/api/claims/:claimId/decision` | Approve or reject a claim | Admin |

### AI

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/ai/suggest-category` | Suggest an item category | Authenticated |

Example request:

```json
{
  "description": "A black Samsung smartphone found near the library"
}
```

### Image Upload

The image upload endpoint accepts JPEG, PNG, and WebP files.

- Maximum upload size: 5 MB.
- Verifies actual file contents using magic bytes.
- Processes images using Sharp.
- Resizes images to a maximum of 1200 × 1200 pixels without enlargement.
- Converts processed images to WebP.
- Uses randomly generated filenames.
- Allows only the item owner to upload an image.

Uploaded images are served from the `/uploads/` path.

## 6. Real-Time Notifications

FindIt uses Socket.IO for real-time communication.

WebSocket connections require a valid JWT access token.

Example client connection:

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000', {
  auth: {
    token: 'YOUR_ACCESS_TOKEN',
  },
});
```

Notification events:

| Event | Recipient | Description |
|---|---|---|
| `admin-notification` | Administrators | New claim submitted |
| `notification` | Student | Claim decision update |

## 7. Security Features

FindIt implements several security measures:

| Security feature | Implementation |
|---|---|
| Authentication | JWT and Passport |
| Password protection | bcrypt hashing |
| Authorization | Student and admin roles |
| Token expiration | 15-minute access tokens |
| Input validation | DTOs and ValidationPipe |
| Unknown input rejection | whitelist and forbidNonWhitelisted |
| HTTP security headers | Helmet |
| Rate limiting | 60 requests per minute |
| CORS | Configured frontend origin allowlist |
| Image validation | Magic-byte file verification |
| Image size restriction | 5 MB limit |
| Image ownership | Only the reporting user can upload |
| Exception handling | Global exception filter |
| Request tracking | Unique request IDs |
| Logging | NestJS Logger and logging interceptor |
| AI reliability | Request timeout and fallback |

## 8. Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- OpenAI API key (optional; AI fallback works without a configured key)

### Clone the repository

```bash
git clone https://github.com/joeleyuel/findIt.git
cd findit
```

### Install dependencies

```bash
npm install
```

### Configure environment variables

Create a `.env` file in the project root.

```env
PORT=3000

JWT_SECRET=replace_with_a_long_random_secret

ADMIN_NAME=FindIt Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace_with_a_strong_password

FRONTEND_URL=http://localhost:3000

AI_API_KEY=
AI_MODEL=gpt-4.1-mini
```

Use a strong, unique JWT secret and administrator password. Never commit your actual `.env` file or expose your API keys.

### Start the development server

```bash
npm run start:dev
```

The API will run at:

`http://localhost:3000`

### Build the project

```bash
npm run build
```

### Run tests

```bash
npm test
```

## 9. API Documentation

FindIt uses Swagger for interactive API documentation.

After starting the application, open:

`http://localhost:3000/docs`

Swagger allows developers to:
- Explore available endpoints.
- View endpoint descriptions.
- Submit API requests.
- Provide JWT Bearer authentication.
- Test protected endpoints.

## 10. Error Handling

The application uses a global exception filter to provide consistent error responses.

Example:

```json
{
  "success": false,
  "statusCode": 404,
  "timestamp": "2026-12-17T10:00:00.000Z",
  "path": "/api/items/999",
  "message": "Item not found"
}
```

Request validation errors are handled through NestJS ValidationPipe.

## 11. Data Storage

The current implementation uses in-memory arrays and data structures.

This keeps the project simple and allows the core functionality to be demonstrated without requiring a database.

**Important:** In-memory data is temporary. Student accounts, item reports, and claims are reset when the server restarts. The administrator account is recreated from the configured environment variables.

Uploaded image files are stored in the local `uploads/` directory and are separate from the in-memory application data.

## 12. Project Structure

```text
findit/
├── src/
│   ├── auth/
│   ├── items/
│   ├── claims/
│   ├── notifications/
│   ├── ai/
│   ├── common/
│   │   ├── filters/
│   │   ├── interceptors/
│   │   └── middleware/
│   ├── app.module.ts
│   └── main.ts
├── uploads/
├── .env
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## 13. Future Improvements

Possible future improvements include:

- Persistent database storage using PostgreSQL.
- Frontend integration.
- Email notifications.
- Advanced item matching.
- Automated deployment.
- Additional integration and end-to-end tests.

## 14. Author

**FindIt – Lost and Found Item Reporting and Claim Management System**

Developed as a backend software engineering project using NestJS and TypeScript.

GitHub Repository: https://github.com/joeleyuel/findIt
