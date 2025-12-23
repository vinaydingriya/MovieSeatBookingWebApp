# Admin Login Setup Guide

## Overview
This guide explains how to set up and use the admin login system for the MovieHouse application.

## Features Implemented
1. ✅ Admin Model in MongoDB
2. ✅ Admin Authentication (Sign in/Sign out)
3. ✅ Admin Login Page (same UI as user login)
4. ✅ Protected Admin Routes
5. ✅ JWT-based Admin Authentication
6. ✅ Admin Credentials Storage in MongoDB

## Setup Instructions

### Step 1: Seed Admin Credentials to Database

Run the seeding script to create the admin user in MongoDB:

```bash
cd Backend
node seedAdmin.js
```

**Default Admin Credentials:**
- Email: `vinay@gmail.com`
- Password: `password`

### Step 2: Start the Backend Server

```bash
cd Backend
npm start
```

The server will run on `http://localhost:5000`

### Step 3: Start the Frontend Development Server

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:5173` (or another port shown in terminal)

## How to Access Admin Panel

### Option 1: Direct URL
Navigate to: `http://localhost:5173/admin/login`

### Option 2: From Login Page
1. Go to user login page (`/auth/login`)
2. Click "Back to Admin Login" link

## Admin Login Credentials

| Field | Value |
|-------|-------|
| Email | `vinay@gmail.com` |
| Password | `password` |

## File Structure

### Backend Files Added/Modified:

**New Files:**
- `models/Admin.js` - Admin database schema
- `controllers/adminAuth.controller.js` - Admin authentication logic
- `routes/adminAuth.routes.js` - Admin auth endpoints
- `seedAdmin.js` - Script to seed admin credentials

**Modified Files:**
- `express.js` - Added admin auth routes
- `routes/adminRoutes.js` - Added protection middleware

### Frontend Files Added/Modified:

**New Files:**
- `src/pages/AdminLoginPage.jsx` - Admin login UI
- `src/routes/AdminPrivateRoute.jsx` - Protected route wrapper for admin
- `src/auth/api-admin-auth.jsx` - Admin API helper functions

**Modified Files:**
- `src/App.jsx` - Added admin login route and protected admin routes

## API Endpoints

### Admin Authentication

**POST `/admin/signin`**
- Login with admin credentials
- Request body: `{ email, password }`
- Response: `{ token, admin: { _id, email, isAdmin } }`

**GET `/admin/signout`**
- Logout admin user
- Response: `{ message: "Admin signed out" }`

### Protected Admin Routes (Require Admin Token)

**GET `/api/admin/dashboard`**
- Get dashboard data
- Requires: Admin JWT token

**GET `/api/admin/all-shows`**
- Get all shows
- Requires: Admin JWT token

**GET `/api/admin/all-bookings`**
- Get all bookings
- Requires: Admin JWT token

## Local Storage Keys

After successful admin login, the following keys are stored in localStorage:

```javascript
localStorage.setItem('admin_token', res.data.token)
localStorage.setItem('admin', JSON.stringify(res.data.admin))
```

## Route Protection Flow

1. User navigates to `/admin/*` routes
2. `AdminPrivateRoute` component checks for `admin_token` in localStorage
3. If token exists → Render admin dashboard
4. If token doesn't exist → Redirect to `/admin/login`
5. Admin authentication middleware validates JWT on each protected API call

## Security Features

1. **JWT Authentication** - All admin routes protected with JWT tokens
2. **Password Hashing** - Passwords encrypted using HMAC-SHA1
3. **Admin-Only Flag** - JWT includes `isAdmin: true` flag
4. **Authorization Check** - Backend verifies admin status before allowing access

## Changing Admin Password

To change admin password, update the credentials in MongoDB directly or create a new admin:

```bash
node seedAdmin.js
```

(This will update if you modify the email/password in seedAdmin.js)

## Troubleshooting

### Admin login not working
1. Ensure MongoDB is running
2. Run `node seedAdmin.js` to seed admin credentials
3. Check if port 5000 is available for backend
4. Clear browser cache and localStorage

### "Admin not found" error
- Admin credentials haven't been seeded yet
- Run: `node seedAdmin.js`

### "Email and password don't match" error
- Verify credentials are correct: `vinay@gmail.com` / `password`
- Ensure no extra spaces in input

### Protected routes not accessible
- Ensure `admin_token` is in localStorage
- Token might have expired, try logging in again
- Check browser console for JWT errors

## Next Steps (Optional Enhancements)

1. Add admin profile management page
2. Implement admin password change functionality
3. Add admin registration/deletion (for future admins)
4. Implement role-based access control (multiple admin roles)
5. Add audit logging for admin actions
6. Implement two-factor authentication (2FA)

---

**Note:** The admin authentication system is completely separate from the user authentication system. Each has its own token storage, routes, and database models.
