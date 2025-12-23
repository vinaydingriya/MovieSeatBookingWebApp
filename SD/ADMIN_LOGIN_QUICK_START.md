# Complete Admin Login Setup - Quick Reference

## 🎯 What You Have Now

Your MovieHouse application now has a **complete admin authentication system** with:

✅ Admin login page  
✅ Admin credentials stored in MongoDB  
✅ Protected admin routes  
✅ JWT-based authentication  
✅ Separate admin and user authentication systems  

---

## 🚀 Getting Started (3 Simple Steps)

### Step 1️⃣: Seed Admin Credentials to Database

Open PowerShell in the Backend folder and run:

```powershell
cd Backend
node seedAdmin.js
```

**Expected Output:**
```
Connected to MongoDB
Admin created successfully with email: vinay@gmail.com
Password: password
```

✅ Admin account is now created in MongoDB

---

### Step 2️⃣: Start Backend Server

In the same PowerShell window (or new one in Backend folder):

```powershell
npm start
```

**Expected Output:**
```
MongoDb Connected: mongodb://localhost:27017/vinayfirstproject
Server started at http://localhost:5000
```

✅ Backend is running on port 5000

---

### Step 3️⃣: Start Frontend Development Server

Open a new PowerShell window in the frontend folder:

```powershell
cd frontend
npm run dev
```

**Expected Output:**
```
VITE v4.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
```

✅ Frontend is running on port 5173

---

## 🔐 How to Login as Admin

### Access the Admin Login Page

**Option A - Direct URL:**
```
http://localhost:5173/admin/login
```

**Option B - From User Login:**
1. Go to http://localhost:5173/auth/login
2. Click link at bottom to go to admin login

### Default Admin Credentials

| Field | Value |
|-------|-------|
| **Email** | `vinay@gmail.com` |
| **Password** | `password` |

### Login Steps

1. Enter email: `vinay@gmail.com`
2. Enter password: `password`
3. Click "Admin Login" button
4. You'll be redirected to admin dashboard at `/admin`

---

## 📊 Admin Dashboard Features

After logging in, you can access:

| Feature | Path | Description |
|---------|------|-------------|
| Dashboard | `/admin` | View overview stats |
| Add Shows | `/admin/add-shows` | Create new movie shows |
| List Shows | `/admin/list-shows` | View all active shows |
| List Bookings | `/admin/list-bookings` | View all bookings |

---

## 🔑 How It Works (Simple Explanation)

```
1. Admin visits http://localhost:5173/admin/login
   ↓
2. Enters email (vinay@gmail.com) and password (password)
   ↓
3. Frontend sends POST request to http://localhost:5000/admin/signin
   ↓
4. Backend checks MongoDB for admin with that email
   ↓
5. Backend verifies password matches
   ↓
6. Backend creates JWT token with isAdmin: true flag
   ↓
7. Token is sent back to frontend
   ↓
8. Frontend stores token in localStorage under 'admin_token'
   ↓
9. Frontend redirects to /admin (admin dashboard)
   ↓
10. When accessing admin pages, token is automatically sent in requests
    ↓
11. Backend verifies token is valid and admin flag is true
    ↓
12. If valid → Admin can see page
    ↓
13. If invalid → Redirected to /admin/login
```

---

## 📁 Files Modified/Created

### Backend New Files:
```
Backend/
├── models/Admin.js                      ← Admin database model
├── controllers/adminAuth.controller.js  ← Admin login logic
├── routes/adminAuth.routes.js           ← Admin login routes
└── seedAdmin.js                         ← Script to create admin user
```

### Backend Modified Files:
```
Backend/
├── express.js                          ← Added admin routes
└── routes/adminRoutes.js               ← Added security middleware
```

### Frontend New Files:
```
frontend/src/
├── pages/AdminLoginPage.jsx            ← Admin login UI
├── routes/AdminPrivateRoute.jsx        ← Protected route wrapper
└── auth/api-admin-auth.jsx             ← API helper functions
```

### Frontend Modified Files:
```
frontend/src/
└── App.jsx                             ← Added admin routes
```

---

## 🛡️ Security Features

### Password Protection
- Passwords are encrypted using HMAC-SHA1
- Passwords have never stored in plain text
- Random salt generated for each password

### Token Protection
- JWT tokens signed with secret key
- Tokens include `isAdmin: true` flag
- Tokens verified on every protected request

### Route Protection
- All `/admin/*` routes require login
- API calls require valid JWT token
- Backend checks admin authorization on each request

---

## ❓ Troubleshooting

### Problem: "Admin not found" error on login

**Solution:**
```powershell
cd Backend
node seedAdmin.js
```

### Problem: Cannot access admin dashboard after login

**Solution 1 - Clear browser data:**
- Open DevTools (F12)
- Go to Application → Local Storage
- Delete entries `admin_token` and `admin`
- Reload page and login again

**Solution 2 - Check backend is running:**
- Ensure `npm start` is running in Backend folder
- Check port 5000 is not blocked

### Problem: "Could not sign in" error

**Possible causes:**
1. Backend server not running → Run `npm start` in Backend
2. MongoDB not running → Start MongoDB
3. Invalid email format → Use `vinay@gmail.com` exactly

### Problem: Can't see admin login page

**Solution:**
1. Check frontend is running: `npm run dev`
2. Check port 5173 (or shown port)
3. Clear browser cache
4. Try incognito window

---

## 🔄 Logout

### How to logout from admin:

1. Look for logout button in admin navbar/sidebar
2. Click logout
3. `admin_token` will be cleared from localStorage
4. You'll be redirected to `/admin/login`

---

## 📝 Changing Admin Credentials

To change admin email or password:

1. Edit `Backend/seedAdmin.js`:
   ```javascript
   const newAdmin = new Admin({
       email: 'newemail@gmail.com',  // Change this
       password: 'newpassword'        // Change this
   });
   ```

2. Delete the old admin from MongoDB (manually or via MongoDB UI)

3. Run:
   ```powershell
   node seedAdmin.js
   ```

---

## 🌐 API Endpoints Reference

### Admin Login
```
POST /admin/signin
Body: { email: "vinay@gmail.com", password: "password" }
Response: { token: "...", admin: { _id, email, isAdmin: true } }
```

### Admin Logout
```
GET /admin/signout
Response: { message: "Admin signed out" }
```

### Protected Admin Endpoints (require token)
```
GET /api/admin/dashboard
GET /api/admin/all-shows
GET /api/admin/all-bookings
```

---

## 💾 Local Storage Keys

After admin login, these are stored:

```javascript
localStorage.admin_token     // JWT token for authentication
localStorage.admin          // Admin info (email, _id, etc)
```

These are automatically managed by the system.

---

## 🎓 Understanding the System

### User Authentication vs Admin Authentication

| Aspect | User | Admin |
|--------|------|-------|
| Login URL | `/auth/login` | `/admin/login` |
| Storage | `token`, `user` | `admin_token`, `admin` |
| Routes | Protected routes (e.g., `/my-bookings`) | Admin panel (e.g., `/admin/dashboard`) |
| JWT Flag | None | `isAdmin: true` |
| Database | `users` collection | `admins` collection |

They are **completely separate** systems!

---

## ✨ Next Steps (Optional)

1. **Add Admin Profile Page** - View/edit admin profile
2. **Change Password Feature** - Let admin change their password
3. **Create More Admins** - Add ability to create additional admin accounts
4. **Admin Activity Log** - Track what admin does
5. **Two-Factor Authentication** - Extra security with 2FA

---

## 📞 Support

If you encounter any issues:

1. **Check MongoDB is running**
   ```powershell
   mongod
   ```

2. **Check ports are available**
   - Port 5000 for backend
   - Port 5173 for frontend
   - Port 27017 for MongoDB

3. **Check all three services are running:**
   - ✅ MongoDB
   - ✅ Backend (`npm start`)
   - ✅ Frontend (`npm run dev`)

4. **Clear browser cache and localStorage**
   - Sometimes old data causes issues

5. **Check browser console** (F12)
   - Look for error messages
   - Share error in terminal output

---

**You're all set! 🎉**

Your admin login system is ready to use. Start with Step 1 to seed the credentials and you'll be good to go!
