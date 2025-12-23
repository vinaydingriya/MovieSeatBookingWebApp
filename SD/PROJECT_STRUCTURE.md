# Admin Login - Project Structure Overview

## 📁 Complete File Structure After Implementation

```
MovieHouse/
│
├── 📖 ADMIN_LOGIN_SETUP.md              ← Full documentation
├── 📖 ADMIN_LOGIN_QUICK_START.md        ← Quick start guide
├── 📖 ADMIN_SETUP_SUMMARY.md            ← Implementation summary
├── 📖 ADMIN_AUTH_FLOW.md                ← Flow diagrams
├── 📖 IMPLEMENTATION_CHECKLIST.md       ← This file structure
│
├── Backend/
│   ├── 📄 server.js                     (no changes)
│   ├── 📄 express.js                    ⭐ MODIFIED - Added admin routes
│   ├── 📄 package.json                  (no changes)
│   ├── 📄 config/
│   │   └── config.js                    (no changes)
│   │
│   ├── 📦 models/
│   │   ├── User.js                      (no changes)
│   │   ├── Booking.js                   (no changes)
│   │   ├── Movie.js                     (no changes)
│   │   ├── Show.js                      (no changes)
│   │   └── ✨ Admin.js                  ← NEW - Admin schema
│   │
│   ├── 🛂 controllers/
│   │   ├── user.controller.js           (no changes)
│   │   ├── auth.controller.js           (no changes)
│   │   ├── bookingController.js         (no changes)
│   │   ├── error.controller.js          (no changes)
│   │   ├── showController.js            (no changes)
│   │   ├── adminController.js           (no changes)
│   │   └── ✨ adminAuth.controller.js   ← NEW - Admin login logic
│   │
│   ├── 🛣️  routes/
│   │   ├── user.routes.js               (no changes)
│   │   ├── auth.routes.js               (no changes)
│   │   ├── bookingRoutes.js             (no changes)
│   │   ├── showRoutes.js                (no changes)
│   │   ├── adminRoutes.js               ⭐ MODIFIED - Added middleware
│   │   └── ✨ adminAuth.routes.js       ← NEW - Admin auth endpoints
│   │
│   ├── 🗄️  Database/
│   │   └── dbErrorHandler.js            (no changes)
│   │
│   ├── ⚙️  middleware/
│   │   ├── auth.js                      (no changes)
│   │   └── requestLogger.js             (no changes)
│   │
│   └── 🌱 ✨ seedAdmin.js               ← NEW - Seed admin to DB
│
├── frontend/
│   ├── 📄 index.html                    (no changes)
│   ├── 📄 package.json                  (no changes)
│   ├── 📄 vite.config.js                (no changes)
│   ├── 📄 eslint.config.js              (no changes)
│   │
│   ├── 🎨 src/
│   │   ├── 🎫 App.jsx                   ⭐ MODIFIED - Added admin routes
│   │   ├── 📄 main.jsx                  (no changes)
│   │   ├── 📄 index.css                 (no changes)
│   │   ├── 📄 api.js                    (no changes)
│   │   │
│   │   ├── 🎨 assets/
│   │   │   └── assets.js                (no changes)
│   │   │
│   │   ├── 🔐 auth/
│   │   │   ├── auth-helper.jsx          (no changes)
│   │   │   ├── api-auth.jsx             (no changes)
│   │   │   └── ✨ api-admin-auth.jsx    ← NEW - Admin API helpers
│   │   │
│   │   ├── 🧩 components/
│   │   │   ├── NavBar.jsx               (no changes)
│   │   │   ├── Footer.jsx               (no changes)
│   │   │   ├── BlurCircle.jsx           (no changes)
│   │   │   ├── MovieCard.jsx            (no changes)
│   │   │   ├── DateSelect.jsx           (no changes)
│   │   │   ├── FeaturedSection.jsx      (no changes)
│   │   │   ├── HeroSection.jsx          (no changes)
│   │   │   ├── Loading.jsx              (no changes)
│   │   │   ├── TrailerSection.jsx       (no changes)
│   │   │   │
│   │   │   └── admin/
│   │   │       ├── AdminNavbar.jsx      (no changes)
│   │   │       ├── AdminSidebar.jsx     (no changes)
│   │   │       └── Title.jsx            (no changes)
│   │   │
│   │   ├── 📖 lib/
│   │   │   ├── dateFormat.js            (no changes)
│   │   │   ├── isoTimeFormat.js         (no changes)
│   │   │   ├── kConverter.js            (no changes)
│   │   │   └── timeFormat.js            (no changes)
│   │   │
│   │   ├── 📄 pages/
│   │   │   ├── Home.jsx                 (no changes)
│   │   │   ├── Movies.jsx               (no changes)
│   │   │   ├── MovieDetails.jsx         (no changes)
│   │   │   ├── SeatLayout.jsx           (no changes)
│   │   │   ├── MyBookings.jsx           (no changes)
│   │   │   ├── Favorite.jsx             (no changes)
│   │   │   ├── LoginPage.jsx            (no changes)
│   │   │   ├── RegisterPage.jsx         (no changes)
│   │   │   ├── test.jsx                 (no changes)
│   │   │   ├── ✨ AdminLoginPage.jsx    ← NEW - Admin login UI
│   │   │   │
│   │   │   └── admin/
│   │   │       ├── Dashboard.jsx        (no changes - will use admin token)
│   │   │       ├── Layout.jsx           (no changes)
│   │   │       ├── AddShows.jsx         (no changes - will use admin token)
│   │   │       ├── ListShows.jsx        (no changes - will use admin token)
│   │   │       └── ListBookings.jsx     (no changes - will use admin token)
│   │   │
│   │   └── 🛣️  routes/
│   │       ├── PrivateRoute.jsx         (no changes)
│   │       └── ✨ AdminPrivateRoute.jsx ← NEW - Admin route protection
│   │
│   └── 📂 public/
│       └── (static assets)
│
```

## 🔄 File Relationship Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                    Frontend (React)                          │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  App.jsx                                                     │
│  ├─ Routes /admin/login → AdminLoginPage.jsx               │
│  ├─ Routes /admin/* → AdminPrivateRoute                    │
│  │                    └─ Protects with admin_token check   │
│  │                                                          │
│  AdminLoginPage.jsx                                         │
│  ├─ Uses api-admin-auth.jsx                               │
│  │  └─ Calls POST /admin/signin                            │
│  └─ Stores admin_token & admin in localStorage            │
│                                                              │
│  AdminPrivateRoute.jsx                                      │
│  └─ Checks localStorage.admin_token                         │
│     ├─ Valid → Render children                             │
│     └─ Invalid → Redirect to /admin/login                  │
│                                                              │
└──────────────────────────────────────────────────────────────┘
                          ⬇️ HTTP ⬇️
┌──────────────────────────────────────────────────────────────┐
│                   Backend (Express)                          │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  express.js                                                  │
│  ├─ app.use('/', adminAuth.routes)                         │
│  │                                                          │
│  adminAuth.routes.js                                        │
│  ├─ POST /admin/signin → adminAuthCtrl.adminSignin()       │
│  ├─ GET /admin/signout → adminAuthCtrl.adminSignout()      │
│  │                                                          │
│  adminAuth.controller.js                                    │
│  ├─ adminSignin()                                           │
│  │  ├─ Find admin by email                                 │
│  │  ├─ Verify password                                     │
│  │  ├─ Generate JWT token                                  │
│  │  └─ Return token & admin info                           │
│  │                                                          │
│  ├─ requireAdminSignin (middleware)                        │
│  │  └─ Validates JWT token                                 │
│  │                                                          │
│  ├─ hasAdminAuthorization (middleware)                     │
│  │  └─ Checks req.auth.isAdmin === true                    │
│  │                                                          │
│  adminRoutes.js                                             │
│  ├─ GET /api/admin/dashboard                               │
│  │  └─ Protected by requireAdminSignin                     │
│  │  └─ Protected by hasAdminAuthorization                  │
│  ├─ GET /api/admin/all-shows                               │
│  │  └─ Protected by middleware                             │
│  └─ GET /api/admin/all-bookings                            │
│     └─ Protected by middleware                             │
│                                                              │
└──────────────────────────────────────────────────────────────┘
                       ⬇️ Database ⬇️
┌──────────────────────────────────────────────────────────────┐
│                    MongoDB                                   │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  Collection: admins                                          │
│  ├─ Model: Admin.js                                         │
│  │  ├─ email (unique)                                       │
│  │  ├─ hashed_password                                      │
│  │  ├─ salt                                                 │
│  │  └─ timestamps                                           │
│  │                                                          │
│  Document (created by seedAdmin.js):                        │
│  ├─ email: "vinay@gmail.com"                              │
│  ├─ hashed_password: "encrypted_hash"                       │
│  └─ salt: "random_salt"                                    │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

## 🎯 Data Flow Paths

### Path 1: Admin Login

```
User Input (email/password)
  ⬇️
AdminLoginPage.jsx handleSubmit()
  ⬇️
api-admin-auth.jsx adminSignin()
  ⬇️
POST /admin/signin (axios request)
  ⬇️
adminAuth.routes.js
  ⬇️
adminAuth.controller.js adminSignin()
  ⬇️
Admin.js model (find + authenticate)
  ⬇️
MongoDB (admins collection)
  ⬇️
[Return admin from DB]
  ⬇️
adminAuth.controller.js (generate JWT)
  ⬇️
[Return token + admin info]
  ⬇️
Frontend (store in localStorage)
  ⬇️
App.jsx (redirect to /admin)
  ⬇️
AdminPrivateRoute (check token)
  ⬇️
Layout (render admin dashboard)
```

### Path 2: Protected Admin API Call

```
User clicks "View Dashboard"
  ⬇️
Dashboard.jsx component
  ⬇️
Fetch API call with admin_token
  ⬇️
GET /api/admin/dashboard
  ⬇️
adminAuth.routes.js
  ⬇️
requireAdminSignin middleware
  ⬇️ [Verify JWT token]
hasAdminAuthorization middleware
  ⬇️ [Check isAdmin flag]
adminController.js getDashboardData()
  ⬇️
Booking.js, Show.js, User.js models
  ⬇️
MongoDB (query data)
  ⬇️
[Aggregate data]
  ⬇️
Return response
  ⬇️
Frontend (display dashboard)
```

### Path 3: Admin Logout

```
User clicks Logout button
  ⬇️
api-admin-auth.js adminSignout()
  ⬇️
GET /admin/signout
  ⬇️
adminAuth.controller.js
  ⬇️
Clear auth cookie
  ⬇️
Frontend (clear localStorage)
  ⬇️
Redirect to /admin/login
```

## 📊 Key Components Map

| Component | File | Purpose | Dependencies |
|-----------|------|---------|--------------|
| Admin Model | `Backend/models/Admin.js` | Database schema | mongoose, crypto |
| Admin Auth | `Backend/controllers/adminAuth.controller.js` | Login logic | jwt, express-jwt |
| Admin Routes | `Backend/routes/adminAuth.routes.js` | API endpoints | express, controller |
| Seed Script | `Backend/seedAdmin.js` | Init data | mongoose, Admin model |
| Admin Login UI | `frontend/pages/AdminLoginPage.jsx` | Login form | react, axios, router |
| Admin Protected Route | `frontend/routes/AdminPrivateRoute.jsx` | Route guard | react-router |
| Admin API Helper | `frontend/auth/api-admin-auth.jsx` | API calls | fetch API |
| App Router | `frontend/App.jsx` | Route config | react-router, components |

## 🔐 Security Checkpoints

```
┌─ Login Request
│  ├─ Validate email format ✓
│  ├─ Validate password length ✓
│  └─ Check for SQL injection (MongoDB safe) ✓
│
├─ Database Lookup
│  ├─ Find by email ✓
│  └─ Verify password hash ✓
│
├─ Token Generation
│  ├─ Sign with secret ✓
│  ├─ Include isAdmin flag ✓
│  └─ Set expiration ✓
│
├─ Token Storage
│  ├─ localStorage (http-only not available) ✓
│  └─ Separate from user token ✓
│
└─ Protected Routes
   ├─ Middleware: requireAdminSignin ✓
   ├─ Middleware: hasAdminAuthorization ✓
   └─ Frontend: AdminPrivateRoute ✓
```

---

**This structure ensures:**
- ✅ Clean separation of concerns
- ✅ Reusable components
- ✅ Multiple security layers
- ✅ Easy maintenance
- ✅ Scalable architecture
