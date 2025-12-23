# 🚀 AppContext - Quick Reference

## Files Created/Modified

✅ **Created:**
- `frontend/src/context/AppContext.jsx` - Main context provider
- `frontend/src/context/useAppContext.js` - Custom hook

✅ **Modified:**
- `frontend/src/main.jsx` - Wrapped app with provider
- `frontend/src/pages/LoginPage.jsx` - Now uses context
- `frontend/src/pages/AdminLoginPage.jsx` - Now uses context
- `frontend/src/pages/admin/AddShows.jsx` - Now uses context

---

## Basic Usage

```jsx
import { useAppContext } from '../context/useAppContext'

const MyComponent = () => {
  const { 
    // User auth
    user, 
    isUserAuthenticated, 
    loginUser, 
    logoutUser,
    
    // Admin auth
    admin, 
    isAdminAuthenticated, 
    loginAdmin, 
    logoutAdmin,
    
    // Utils
    loading,
    userAxios,
    adminAxios,
    getToken,
  } = useAppContext()

  return <div>Your component</div>
}
```

---

## Common Patterns

### User Login
```jsx
const handleLogin = async (email, password) => {
  try {
    await loginUser(email, password)
    // Navigate to home
  } catch (error) {
    // Show error
  }
}
```

### Admin Login
```jsx
const handleAdminLogin = async (email, password) => {
  try {
    await loginAdmin(email, password)
    // Navigate to admin
  } catch (error) {
    // Show error
  }
}
```

### Make API Call (User)
```jsx
const fetchData = async () => {
  try {
    // Token auto-added by interceptor
    const { data } = await userAxios.get('/api/endpoint')
    // Use data
  } catch (error) {
    // On 401, interceptor auto-refreshes and retries
    // Use error
  }
}
```

### Make API Call (Admin)
```jsx
const fetchData = async () => {
  try {
    // Token auto-added by interceptor
    const { data } = await adminAxios.get('/api/endpoint')
    // Use data
  } catch (error) {
    // On 401, interceptor auto-refreshes and retries
    // Use error
  }
}
```

### Check if Authenticated
```jsx
{isUserAuthenticated ? (
  <div>Logged in as {user.email}</div>
) : (
  <div>Please login</div>
)}
```

### Logout
```jsx
const handleLogout = async () => {
  await logoutUser()  // or logoutAdmin()
  // Redirect to login
}
```

---

## What's Automatic

✅ **Token Storage** - Tokens saved to localStorage automatically  
✅ **Token Injection** - Added to every API request automatically  
✅ **Token Refresh** - When 401, auto-refresh and retry  
✅ **Logout** - Clears all tokens automatically  
✅ **Error Handling** - Redirects to login on refresh fail  

---

## API Methods

| Method | Purpose | Returns |
|--------|---------|---------|
| `loginUser(email, pass)` | User login | `{user, token, refreshToken}` |
| `registerUser(userData)` | User registration | `{user, token, refreshToken}` |
| `logoutUser()` | User logout | - |
| `refreshUserToken()` | Manual token refresh | new token |
| `loginAdmin(email, pass)` | Admin login | `{admin, accessToken, refreshToken}` |
| `logoutAdmin()` | Admin logout | - |
| `refreshAdminToken()` | Manual token refresh | new token |
| `getToken()` | Get current token | token string |
| `getAxios()` | Get axios instance | axios instance |

---

## State Values

| State | Type | Description |
|-------|------|-------------|
| `user` | object | User data `{_id, email, ...}` |
| `isUserAuthenticated` | boolean | User logged in? |
| `admin` | object | Admin data `{_id, email, isAdmin, ...}` |
| `isAdminAuthenticated` | boolean | Admin logged in? |
| `loading` | boolean | Operation in progress? |
| `userAxios` | instance | Axios for user API calls |
| `adminAxios` | instance | Axios for admin API calls |
| `API_BASE_URL` | string | `http://localhost:5000` |

---

## Token Info

**Access Token:**
- Lifetime: 15 minutes (user) or 15 minutes (admin)
- Stored in: `localStorage.token` or `localStorage.admin_token`
- Used for: API requests

**Refresh Token:**
- Lifetime: 7 days
- Stored in: `localStorage.refresh_token` or `localStorage.admin_refresh_token`
- Used for: Getting new access token when it expires

---

## Import Paths

```jsx
// Correct imports
import { useAppContext } from '../context/useAppContext'
import { AppContextProvider } from '../context/AppContext'

// Wrong - Don't do this
import { useAppContext } from '../context/AppContext'  // ❌
import useAppContext from '../context/useAppContext'  // ❌
```

---

## Components to Update

Still need to update these files to use context:
- `RegisterPage.jsx`
- `Dashboard.jsx` 
- `ListShows.jsx`
- `ListBookings.jsx`
- Any component making axios calls

**Replace:**
```jsx
import axios from 'axios'
const res = await axios.get('http://localhost:5000/api/...')
```

**With:**
```jsx
import { useAppContext } from '../context/useAppContext'
const { userAxios } = useAppContext()
const res = await userAxios.get('/api/...')
```

---

## Debugging

### Check if user is logged in
```jsx
const { user, isUserAuthenticated } = useAppContext()
console.log('Authenticated:', isUserAuthenticated)
console.log('User:', user)
```

### Check tokens in console
```javascript
console.log('User Token:', localStorage.getItem('token'))
console.log('Admin Token:', localStorage.getItem('admin_token'))
console.log('User:', JSON.parse(localStorage.getItem('user')))
console.log('Admin:', JSON.parse(localStorage.getItem('admin')))
```

### Clear all auth data
```javascript
localStorage.clear()
location.reload()
```

---

## Key Features

🔐 **Security**
- Tokens auto-refreshed before expiry
- Failed 401 requests auto-retry
- Secure token storage in localStorage

🎯 **Simplicity**
- Single hook to access all auth
- No manual token management
- Consistent API across app

⚡ **Performance**
- Tokens auto-injected to requests
- Failed requests auto-retry
- No manual refresh calls needed

🛡️ **Reliability**
- Automatic error handling
- Graceful logout on failure
- Fallback to login page

---

## Testing Checklist

- [ ] User can login
- [ ] Tokens stored in localStorage
- [ ] User can make API calls
- [ ] User can logout
- [ ] Admin can login
- [ ] Admin tokens stored separately
- [ ] Admin can make API calls
- [ ] Admin can logout
- [ ] 401 errors trigger refresh
- [ ] New token used after refresh
- [ ] Original request retried

---

**For detailed documentation, see: `APPCONTEXT_SETUP.md`**
