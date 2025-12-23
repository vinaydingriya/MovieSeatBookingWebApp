# Admin Authentication Flow Diagram

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Route: /admin/login                                            │
│  ├─ Component: AdminLoginPage.jsx                              │
│  │  └─ Form: email & password input                            │
│  └─ API Call: POST /admin/signin                               │
│                                                                  │
│  Storage:                                                       │
│  ├─ localStorage.admin_token (JWT Token)                       │
│  └─ localStorage.admin (Admin Info)                            │
│                                                                  │
│  Protected Routes:                                              │
│  ├─ /admin (Dashboard)                                         │
│  ├─ /admin/add-shows                                           │
│  ├─ /admin/list-shows                                          │
│  └─ /admin/list-bookings                                       │
│     All wrapped with AdminPrivateRoute                          │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                            ⬇️ HTTP Requests ⬇️
┌─────────────────────────────────────────────────────────────────┐
│                      Backend (Express.js)                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  POST /admin/signin                                             │
│  ├─ Controller: adminAuth.controller.js                        │
│  ├─ Logic:                                                      │
│  │  1. Find admin by email in MongoDB                          │
│  │  2. Verify password using authenticate()                   │
│  │  3. Generate JWT token (includes isAdmin: true)            │
│  │  4. Return token & admin info                              │
│  └─ Response: { token, admin: { _id, email, isAdmin } }       │
│                                                                  │
│  Protected Routes Middleware:                                   │
│  ├─ requireAdminSignin                                         │
│  │  └─ Validates JWT token from cookie                        │
│  └─ hasAdminAuthorization                                      │
│     └─ Checks if req.auth.isAdmin === true                    │
│                                                                  │
│  Protected Endpoints:                                           │
│  ├─ GET /api/admin/dashboard                                   │
│  ├─ GET /api/admin/all-shows                                   │
│  └─ GET /api/admin/all-bookings                                │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                            ⬇️ Database Queries ⬇️
┌─────────────────────────────────────────────────────────────────┐
│                    MongoDB (Database)                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Collection: admins                                             │
│  ├─ Document 1:                                                │
│  │  {                                                           │
│  │    _id: ObjectId("..."),                                    │
│  │    email: "vinay@gmail.com",                                │
│  │    hashed_password: "encrypted_hash",                       │
│  │    salt: "random_salt",                                     │
│  │    created: Date,                                           │
│  │    updated: Date                                            │
│  │  }                                                           │
│  └─                                                             │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Login Flow Step-by-Step

```
START
  ⬇️
User visits /admin/login
  ⬇️
Renders AdminLoginPage.jsx
  ⬇️
User enters email & password
  ⬇️
Form submitted
  ⬇️
POST /admin/signin (with email & password)
  ⬇️
Backend adminAuth.controller.adminSignin()
  ├─ Find admin by email in MongoDB
  ⬇️ (Found?)
  ├─ NO → Return 401 "Admin not found"
  ⬇️       └─ Frontend shows error
  ├─ YES → Verify password
  ⬇️ (Password matches?)
  ├─ NO → Return 401 "Email and password don't match"
  ⬇️       └─ Frontend shows error
  ├─ YES → Generate JWT token
  ⬇️
Token = jwt.sign({ _id, isAdmin: true }, jwtSecret)
  ⬇️
Return { token, admin: { _id, email, isAdmin } }
  ⬇️
Frontend receives response
  ⬇️
Store in localStorage:
  ├─ admin_token = token
  └─ admin = admin object
  ⬇️
Navigate to /admin
  ⬇️
AdminPrivateRoute checks:
  ├─ admin_token in localStorage?
  ├─ YES → Render Layout & Dashboard
  └─ NO → Redirect to /admin/login
  ⬇️
SUCCESS ✅
```

## Protected Route Access Flow

```
User clicks on admin feature
  ⬇️
AdminPrivateRoute middleware
  ├─ Check: localStorage.getItem('admin_token')
  ├─ Found? YES ✅ → Proceed to component
  └─ Found? NO ❌ → Redirect to /admin/login
  ⬇️
Component loads
  ⬇️
API request to /api/admin/*
  ├─ Header includes: Authorization: Bearer <admin_token>
  ⬇️
Backend receives request
  ├─ Middleware: requireAdminSignin
  │  ├─ Validates JWT token
  │  ├─ Valid? YES ✅ → Attach auth to req.auth
  │  └─ Valid? NO ❌ → Return 401 Unauthorized
  ⬇️
Middleware: hasAdminAuthorization
  ├─ Check: req.auth.isAdmin === true
  ├─ Is admin? YES ✅ → Continue to route handler
  └─ Is admin? NO ❌ → Return 403 Forbidden
  ⬇️
Route handler executes
  ├─ Fetch data from database
  ├─ Return response to frontend
  ⬇️
SUCCESS ✅
```

## Token Structure

### JWT Token Payload (After Decoding)
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "isAdmin": true,
  "iat": 1699680000,
  "exp": 1699689999
}
```

### Stored in Browser
```
localStorage:
├─ admin_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
└─ admin: "{\"_id\":\"...\",\"email\":\"vinay@gmail.com\",\"isAdmin\":true}"
```

## Comparison: User vs Admin Authentication

```
┌──────────────────┬────────────────────────┬────────────────────────┐
│ Component        │ User Authentication    │ Admin Authentication   │
├──────────────────┼────────────────────────┼────────────────────────┤
│ Model            │ User.js                │ Admin.js               │
│ Controller       │ auth.controller.js     │ adminAuth.controller   │
│ Routes           │ /auth/signin           │ /admin/signin          │
│ Storage Key      │ token                  │ admin_token            │
│ User Key         │ user                   │ admin                  │
│ Login Page       │ /auth/login            │ /admin/login           │
│ Protected Route  │ PrivateRoute.jsx       │ AdminPrivateRoute.jsx  │
│ Protected Pages  │ /my-bookings, /fav    │ /admin/*               │
│ Token Flag       │ (none)                 │ isAdmin: true          │
│ DB Collection    │ users                  │ admins                 │
└──────────────────┴────────────────────────┴────────────────────────┘
```

## Security Features

```
🔐 Password Security
   ├─ HMAC-SHA1 hashing with salt
   ├─ Random salt generated per admin
   └─ Password never stored in plain text

🔐 Token Security
   ├─ JWT signed with secret
   ├─ Includes isAdmin flag for authorization
   ├─ Token verified on every protected request
   └─ Cannot be forged without secret

🔐 Route Protection
   ├─ All admin routes require valid token
   ├─ Additional admin check on sensitive routes
   ├─ Separate from user authentication
   └─ Clear error messages for unauthorized access

🔐 Database Security
   ├─ MongoDB connection with config
   ├─ Email field unique (prevents duplicates)
   └─ Proper input validation
```

## Environment & Configuration

```
Backend Configuration (config.js):
├─ port: 5000
├─ jwtSecret: "YOUR_secret_key"
└─ mongoUri: "mongodb://localhost:27017/vinayfirstproject"

Frontend Configuration:
├─ API Base: http://localhost:5000
├─ Admin Login: http://localhost:5173/admin/login
└─ Admin Dashboard: http://localhost:5173/admin

Development Environment:
├─ Backend: Node.js + Express
├─ Frontend: React + Vite
├─ Database: MongoDB
└─ Auth: JWT + Cookies
```

---

**Note:** This diagram shows the complete flow of admin authentication in the MovieHouse application.
