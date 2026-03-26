# 🔗 URL Shortener API

A TinyURL-style URL shortener with custom aliases, click tracking, expiry, and user accounts.

## ✨ Features
- Shorten any URL (no auth required)
- Custom alias support
- Link expiry (set days until expiration)
- Click tracking (IP, user-agent, referer, timestamp)
- Stats endpoint per short URL
- User accounts to manage their own URLs
- Redirect with 302

## 🛠 Tech Stack
- Node.js, Express.js, MongoDB + Mongoose, nanoid, JWT

## 📁 Project Structure
```
04-url-shortener/
├── src/
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   └── url.controller.js
│   ├── middleware/auth.middleware.js
│   ├── models/
│   │   ├── url.model.js
│   │   └── user.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   └── url.routes.js
│   └── server.js
├── .env.example
├── package.json
└── README.md
```

## 🚀 Setup & Run
```bash
npm install && cp .env.example .env
# Add BASE_URL to .env (e.g. http://localhost:5000)
npm run dev
```

## 📡 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/url/shorten` | Shorten a URL | Optional |
| GET | `/:code` | Redirect to original URL | ❌ |
| GET | `/api/url/:code/stats` | Get click stats | ❌ |
| GET | `/api/url/my` | Get my URLs | ✅ |
| DELETE | `/api/url/:code` | Delete a URL | ✅ |

## 📋 Request Examples

### Shorten URL
```json
POST /api/url/shorten
{
  "originalUrl": "https://www.example.com/very/long/path",
  "customAlias": "my-link",
  "expiresInDays": 30
}
```

### Response
```json
{
  "shortUrl": "http://localhost:5000/my-link",
  "shortCode": "my-link",
  "originalUrl": "https://www.example.com/very/long/path",
  "expiresAt": "2024-08-01T00:00:00.000Z"
}
```

