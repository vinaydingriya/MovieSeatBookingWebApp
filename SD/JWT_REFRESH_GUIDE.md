# JWT Token Refresh Implementation Guide

## Overview

Added automatic JWT token refresh functionality to prevent unauthorized access when navigating back to the admin page. The system now uses:

- **Access Token**: Short-lived (15 minutes) - used for API requests
- **Refresh Token**: Long-lived (7 days) - used to get a new access token

## Changes Made

### Backend Changes

#### 1. Updated `adminAuth.controller.js`

**Added token expiration constants:**
```javascript
const ACCESS_TOKEN_EXPIRY = '15m'   // 15 minutes
const REFRESH_TOKEN_EXPIRY = '7d'   // 7 days
```

**Modified `adminSignin()` to:**
- Generate short-lived access token
- Generate long-lived refresh token
- Return both tokens to frontend
- Set secure cookies with tokens

**Added new endpoint `refreshAdminToken()`:**
- Validates refresh token
- Checks if admin still exists
- Generates new access token
- Returns new token to frontend

**Updated `adminSignout()` to:**
- Clear both access and refresh tokens

#### 2. Updated `adminAuth.routes.js`

**Added new route:**
```javascript
router.route('/admin/refresh-token')
  .post(adminAuthCtrl.refreshAdminToken)
```

### Frontend Changes

#### 1. Updated `api-admin-auth.jsx`

**Added new function `refreshAdminToken()`:**
- Takes refresh token from localStorage
- Calls `/admin/refresh-token` endpoint
- Updates access token in localStorage
- Clears all tokens if refresh fails

#### 2. Updated `AdminLoginPage.jsx`

**Modified to store both tokens:**
```javascript
localStorage.setItem('admin_token', res.data.accessToken)
localStorage.setItem('admin_refresh_token', res.data.refreshToken)
```

#### 3. Updated `AdminPrivateRoute.jsx`

**Enhanced with token validation:**
- Checks if access token exists
- Decodes token to check expiry time
- Automatically calls refresh if token expired
- Shows loading state while checking
- Redirects to login if both tokens are invalid

#### 4. Created `adminAxios.js`

**New axios instance with interceptors:**
- **Request Interceptor**: Adds access token to all API request headers
- **Response Interceptor**: 
  - Automatically refreshes token on 401 error
  - Retries failed request with new token
  - Redirects to login if refresh fails

## How It Works

### Login Flow
```
1. Admin enters credentials
   ↓
2. Backend validates and generates:
   - Access Token (15 min)
   - Refresh Token (7 days)
   ↓
3. Frontend stores both tokens
   ↓
4. Admin can access dashboard
```

### Token Validation Flow
```
1. Admin navigates to admin page
   ↓
2. AdminPrivateRoute checks access token expiry
   ↓
3. If expired:
   - Calls refreshAdminToken()
   - Backend validates refresh token
   - Returns new access token
   - Updates localStorage
   ↓
4. If still valid:
   - Allows access to page
   ↓
5. If refresh fails:
   - Clears all tokens
   - Redirects to login page
```

### API Request Flow
```
1. Admin component makes API call
   ↓
2. adminAxios Request Interceptor:
   - Adds access token to headers
   ↓
3. Backend validates token
   ↓
4. If valid:
   - Returns data
   ↓
5. If invalid (401):
   - Response Interceptor triggered
   - Automatically refreshes token
   - Retries request with new token
   ↓
6. If refresh fails:
   - Redirects to login
```

## localStorage Keys

After login, the following keys are stored:

```javascript
localStorage.admin_token          // Access token (15 min expiry)
localStorage.admin_refresh_token  // Refresh token (7 day expiry)
localStorage.admin                // Admin user info
```

## API Endpoints

### Login
```
POST /admin/signin
Body: { email, password }
Response: { 
  accessToken: "...",
  refreshToken: "...",
  admin: { _id, email, isAdmin }
}
```

### Refresh Token
```
POST /admin/refresh-token
Body: { refreshToken }
Response: {
  accessToken: "...",
  message: "Token refreshed successfully"
}
```

### Logout
```
GET /admin/signout
Response: { message: "Admin signed out" }
```

## Token Structure

### Access Token (JWT)
```json
{
  "_id": "admin_object_id",
  "isAdmin": true,
  "iat": 1699680000,
  "exp": 1699680900  // Expires in 15 minutes
}
```

### Refresh Token (JWT)
```json
{
  "_id": "admin_object_id",
  "isAdmin": true,
  "type": "refresh",
  "iat": 1699680000,
  "exp": 1707120000  // Expires in 7 days
}
```

## Security Features

1. **Token Expiration**: Tokens have specific expiry times
2. **Token Validation**: Backend validates all tokens
3. **Automatic Refresh**: Seamless token refresh without user action
4. **Auto Retry**: Failed requests automatically retry with refreshed token
5. **Secure Cookies**: Tokens stored in httpOnly cookies (when possible)
6. **Automatic Logout**: User logged out if refresh token expires

## Testing the Refresh Functionality

### Test 1: Access Expired Token
1. Login as admin
2. Wait for access token to expire (15 minutes)
3. Try to access admin page
4. System should automatically refresh token
5. Access should be granted

### Test 2: Refresh Token Expiration
1. Login as admin
2. Wait for refresh token to expire (7 days)
3. Try to access admin page
4. System should redirect to login
5. Cannot access admin page

### Test 3: API Call with Expired Token
1. Login as admin
2. Wait for access token to expire
3. Make API call (e.g., fetch dashboard data)
4. Interceptor should automatically refresh token
5. API call should succeed with new token

## Configuration

### Change Token Expiry Times

Edit `Backend/controllers/adminAuth.controller.js`:

```javascript
// Modify these constants
const ACCESS_TOKEN_EXPIRY = '15m'   // Change as needed
const REFRESH_TOKEN_EXPIRY = '7d'   // Change as needed
```

### Disable Auto-Refresh

If you want to disable automatic token refresh, modify `AdminPrivateRoute.jsx` to not call `refreshAdminToken()`.

## Troubleshooting

### Issue: "Invalid refresh token" error
**Solution**: Clear localStorage and login again

### Issue: Infinite redirect loop
**Solution**: Check that refresh token is valid in localStorage

### Issue: Token not refreshing automatically
**Solution**: Ensure `adminAxios.js` is being used for API calls

### Issue: Admin logged out unexpectedly
**Solution**: Refresh token may have expired (7 days). Login again.

## Files Modified

1. `Backend/controllers/adminAuth.controller.js` - Added token expiry and refresh
2. `Backend/routes/adminAuth.routes.js` - Added refresh endpoint
3. `frontend/src/auth/api-admin-auth.jsx` - Added refresh function
4. `frontend/src/pages/AdminLoginPage.jsx` - Store both tokens
5. `frontend/src/routes/AdminPrivateRoute.jsx` - Check token validity
6. `frontend/src/api/adminAxios.js` - NEW - Axios interceptors

## Next Steps

1. Use `adminAxios` instead of `axios` for all admin API calls
2. Update all admin components to use `adminAxios`
3. Test the refresh functionality thoroughly
4. Monitor token expiry and refresh in browser console

## Example Usage in Components

```jsx
import adminAxios from '../api/adminAxios';

// In your component
useEffect(() => {
  const fetchDashboard = async () => {
    try {
      const response = await adminAxios.get('/api/admin/dashboard');
      // Use response data
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    }
  };

  fetchDashboard();
}, []);
```

---

**Implementation Date**: November 11, 2025  
**Status**: ✅ Complete  
**Version**: 2.0 (with JWT Refresh)
