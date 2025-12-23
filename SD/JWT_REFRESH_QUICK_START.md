# JWT Token Refresh - Quick Setup Guide

## ✅ What's New

Your admin login system now has **automatic JWT token refresh** functionality:

- ✅ **Access Token** (15 minutes) - Short-lived, for API requests
- ✅ **Refresh Token** (7 days) - Long-lived, to get new access token
- ✅ **Automatic Refresh** - Tokens automatically refresh when expired
- ✅ **Seamless Experience** - No manual re-login needed
- ✅ **Secure** - Multi-layer token validation

---

## 🚀 How to Use

### Step 1: Update Admin Components

Replace `axios` with `adminAxios` in your admin components:

**Before:**
```jsx
import axios from 'axios'

// In component
const response = await axios.get("http://localhost:5000/api/admin/dashboard")
```

**After:**
```jsx
import adminAxios from '../api/adminAxios'

// In component
const response = await adminAxios.get("/api/admin/dashboard")
```

### Step 2: Test the System

1. **Login** as admin
2. **Wait 15 minutes** (or modify token expiry in config)
3. **Make an API call** from admin page
4. System should automatically refresh token
5. API call succeeds without re-login ✅

---

## 📝 Files Changed

### Backend (2 files)
```
✅ controllers/adminAuth.controller.js
   - Added ACCESS_TOKEN_EXPIRY = '15m'
   - Added REFRESH_TOKEN_EXPIRY = '7d'
   - Updated adminSignin() with dual tokens
   - Added refreshAdminToken() endpoint
   - Updated adminSignout() to clear both tokens

✅ routes/adminAuth.routes.js
   - Added POST /admin/refresh-token route
```

### Frontend (4 files + 1 new)
```
✅ auth/api-admin-auth.jsx
   - Added refreshAdminToken() function

✅ pages/AdminLoginPage.jsx
   - Store both accessToken and refreshToken

✅ routes/AdminPrivateRoute.jsx
   - Validate token expiry
   - Auto-refresh expired tokens
   - Show loading state

✅ api/adminAxios.js (NEW)
   - Request interceptor (add token to headers)
   - Response interceptor (auto-refresh on 401)
```

---

## 🔄 Token Flow Diagram

```
LOGIN
  ↓
Generate Access Token (15 min)
Generate Refresh Token (7 days)
  ↓
Store both in localStorage
  ↓
ACCESS ADMIN PAGE
  ↓
Check token expiry
  ↓
If expired → Refresh automatically
If valid → Access granted
  ↓
MAKE API CALL
  ↓
Add access token to headers
  ↓
If 401 → Auto-refresh and retry
If success → Return data
  ↓
NAVIGATE AWAY & BACK
  ↓
Check token expiry
  ↓
If expired → Refresh automatically
If valid → Access granted
```

---

## 🔐 Token Details

### Access Token
- **Expiry**: 15 minutes
- **Purpose**: API requests
- **Storage**: localStorage + cookies
- **Renewal**: Automatic when expired

### Refresh Token
- **Expiry**: 7 days
- **Purpose**: Generate new access token
- **Storage**: localStorage + cookies
- **Renewal**: Only when user logs in

---

## 📊 localStorage Keys

After login:
```javascript
localStorage.admin_token              // Current access token
localStorage.admin_refresh_token      // Refresh token
localStorage.admin                    // Admin user info
```

---

## 🎯 Key Features

### ✅ Automatic Refresh
- Tokens refresh automatically when expired
- No manual re-login needed
- Seamless user experience

### ✅ Auto-Retry Failed Requests
- API calls automatically retry with refreshed token
- Failed 401 responses are handled transparently
- User doesn't see errors for token expiry

### ✅ Validation on Page Load
- AdminPrivateRoute validates token on each page
- Automatically refreshes if expired
- Redirects to login if refresh fails

### ✅ Secure Token Management
- Tokens validated on backend
- Admin existence verified on refresh
- Corrupted tokens rejected

---

## 🔧 Configuration

### Change Token Expiry Times

Edit `Backend/controllers/adminAuth.controller.js`:

```javascript
// Default: 15 minutes
const ACCESS_TOKEN_EXPIRY = '15m'

// Default: 7 days
const REFRESH_TOKEN_EXPIRY = '7d'

// Examples:
// '5m' = 5 minutes
// '1h' = 1 hour
// '24h' = 24 hours
// '30d' = 30 days
```

---

## 🧪 Testing Scenarios

### Scenario 1: Token Expires During Page Visit
1. Login as admin
2. Stare at admin page for 15+ minutes
3. Navigate to another page
4. Navigate back to admin
5. ✅ Should still have access (token auto-refreshed)

### Scenario 2: API Call with Expired Token
1. Login as admin
2. Keep page open for 15+ minutes
3. Click button that makes API call
4. ✅ Should succeed (token auto-refreshed)

### Scenario 3: Refresh Token Expires
1. Login as admin
2. Note the login time
3. Wait 7+ days
4. Try to access admin page
5. ✅ Should redirect to login (refresh token expired)

### Scenario 4: Manual Logout
1. Login as admin
2. Click logout button
3. ✅ Both tokens should clear
4. ✅ Should redirect to login page

---

## 📞 Common Issues & Solutions

### Issue: "Invalid refresh token" error

**Cause**: Refresh token is corrupted or expired

**Solution**: 
```javascript
// Clear localStorage manually
localStorage.removeItem('admin_token')
localStorage.removeItem('admin_refresh_token')
localStorage.removeItem('admin')
// Then login again
```

### Issue: Still can access admin page without login

**Cause**: AdminPrivateRoute not checking token properly

**Solution**:
1. Clear browser cache
2. Clear localStorage (see above)
3. Restart frontend server
4. Login again

### Issue: API calls still failing with 401

**Cause**: Components using axios instead of adminAxios

**Solution**:
1. Check all admin components
2. Replace `import axios` with `import adminAxios`
3. Replace `axios.get()` with `adminAxios.get()`
4. Restart frontend server

### Issue: Infinite redirect loop

**Cause**: Refresh token missing but access token present

**Solution**: Clear all tokens and login again

---

## 📋 Checklist Before Going Live

- [ ] Restart backend server
- [ ] Restart frontend server (or clear build cache)
- [ ] Clear browser localStorage (`F12 → Application → Storage → Clear All`)
- [ ] Login as admin
- [ ] Test accessing admin pages
- [ ] Test API calls from admin pages
- [ ] Test logout
- [ ] Wait 15+ minutes and test again
- [ ] Check browser console for any errors

---

## 🔍 Debugging

### View Token in Browser Console

```javascript
// Check access token
console.log(localStorage.getItem('admin_token'))

// Check refresh token
console.log(localStorage.getItem('admin_refresh_token'))

// Decode access token to see payload
const token = localStorage.getItem('admin_token').split('.')
console.log(JSON.parse(atob(token[1])))
```

### Monitor Token Refresh

Look for these logs in console:
```
Token refresh error: ...        // If refresh failed
Token refreshed successfully    // If refresh succeeded
```

---

## 🎓 How Axios Interceptor Works

**Request Interceptor:**
```
1. Component makes API call
   ↓
2. Interceptor adds Authorization header with token
   ↓
3. Request sent to backend
```

**Response Interceptor:**
```
1. Response received
   ↓
2. Check if status is 401 (Unauthorized)
   ↓
3. If yes → Automatically refresh token
   ↓
4. Retry original request with new token
   ↓
5. If successful → Return data
   ↓
6. If refresh fails → Redirect to login
```

---

## 📚 Documentation Files

- `JWT_REFRESH_GUIDE.md` - Detailed technical guide
- `ADMIN_LOGIN_SETUP.md` - General admin setup
- `ADMIN_AUTH_FLOW.md` - Flow diagrams

---

## 🎉 Summary

Your admin system now has:
- ✅ Automatic token refresh
- ✅ Short-lived access tokens (15 min)
- ✅ Long-lived refresh tokens (7 days)
- ✅ Seamless user experience
- ✅ Secure token management
- ✅ Auto-retry failed requests

**Next Steps:**
1. Update admin components to use `adminAxios`
2. Test the refresh functionality
3. Monitor token expiry in development
4. Deploy to production

---

**Implementation Date**: November 11, 2025  
**Status**: ✅ Ready to Use

**Happy coding! 🚀**
