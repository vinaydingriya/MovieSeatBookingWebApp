# 📌 AppContext - Reference Card

## One-Page Quick Reference

### Import
```jsx
import { useAppContext } from '../context/useAppContext'
```

### In Component
```jsx
const {
  // User
  user, isUserAuthenticated, loginUser, registerUser, logoutUser, refreshUserToken, userAxios,
  // Admin
  admin, isAdminAuthenticated, loginAdmin, logoutAdmin, refreshAdminToken, adminAxios,
  // Utils
  loading, getToken, getAxios, API_BASE_URL
} = useAppContext()
```

---

## User Methods

| Method | Usage | Returns |
|--------|-------|---------|
| `loginUser(email, password)` | `await loginUser('user@email.com', 'pass')` | `{user, token, refreshToken}` |
| `registerUser(userData)` | `await registerUser({email, password, name})` | `{user, token, refreshToken}` |
| `logoutUser()` | `await logoutUser()` | void |
| `refreshUserToken()` | `const token = await refreshUserToken()` | token string |

---

## Admin Methods

| Method | Usage | Returns |
|--------|-------|---------|
| `loginAdmin(email, password)` | `await loginAdmin('admin@email.com', 'pass')` | `{admin, accessToken, refreshToken}` |
| `logoutAdmin()` | `await logoutAdmin()` | void |
| `refreshAdminToken()` | `const token = await refreshAdminToken()` | token string |

---

## State Values

| Value | Type | Description |
|-------|------|-------------|
| `user` | object\|null | Current user or null |
| `admin` | object\|null | Current admin or null |
| `isUserAuthenticated` | boolean | Is user logged in |
| `isAdminAuthenticated` | boolean | Is admin logged in |
| `loading` | boolean | Operation in progress |
| `userAxios` | instance | Axios for user API |
| `adminAxios` | instance | Axios for admin API |

---

## Common Patterns

### Login Flow
```jsx
const handleLogin = async (email, password) => {
  try {
    await loginUser(email, password)
    navigate('/') // Redirected automatically
  } catch (err) {
    setError(err.message)
  }
}
```

### API Call
```jsx
useEffect(() => {
  const fetch = async () => {
    const { data } = await userAxios.get('/api/movies')
    setMovies(data)
  }
  fetch()
}, [userAxios])
```

### Protected Route
```jsx
if (!isUserAuthenticated) return <Navigate to="/auth/login" />
return <Dashboard user={user} />
```

### Check Auth
```jsx
{isUserAuthenticated ? (
  <p>Hello, {user.email}</p>
) : (
  <p>Please login</p>
)}
```

---

## Token Info

**User Tokens:**
- Access: localStorage.token (15 min expiry)
- Refresh: localStorage.refresh_token (7 days)

**Admin Tokens:**
- Access: localStorage.admin_token (15 min expiry)
- Refresh: localStorage.admin_refresh_token (7 days)

**Automatic:**
✓ Stored automatically after login
✓ Sent automatically with requests
✓ Refreshed automatically on 401
✓ Cleared automatically on logout

---

## API Calls

### User Request
```jsx
const { userAxios } = useAppContext()
// Token automatically added!
await userAxios.get('/api/movies')
await userAxios.post('/api/booking', data)
await userAxios.put('/api/booking/123', data)
await userAxios.delete('/api/booking/123')
```

### Admin Request
```jsx
const { adminAxios } = useAppContext()
// Admin token automatically added!
await adminAxios.get('/api/show/all')
await adminAxios.post('/api/show', data)
await adminAxios.put('/api/show/123', data)
await adminAxios.delete('/api/show/123')
```

---

## What NOT To Do

❌ `import axios from 'axios'`  
❌ Manual authorization headers  
❌ Hardcoded http://localhost:5000  
❌ localStorage token retrieval  
❌ Manual token refresh logic  

---

## Debugging

### Check Auth Status
```javascript
const { user, isUserAuthenticated } = useAppContext()
console.log('Auth:', isUserAuthenticated, 'User:', user)
```

### Check Tokens
```javascript
console.log('Token:', localStorage.token)
console.log('Refresh Token:', localStorage.refresh_token)
```

### Check Network
- Open DevTools → Network
- Look for Authorization header
- Should see: `Authorization: Bearer eyJ...`

---

## Errors & Solutions

| Error | Solution |
|-------|----------|
| "useAppContext must be used within AppContextProvider" | Check main.jsx wrapping |
| Token not added to requests | Check using userAxios or adminAxios |
| 401 errors repeating | Clear localStorage, try again |
| Can't login | Backend running? Check network tab |
| Import errors | Use: `from '../context/useAppContext'` |

---

## File Paths

**From `pages/LoginPage.jsx`:**
```jsx
import { useAppContext } from '../context/useAppContext'
```

**From `pages/admin/Dashboard.jsx`:**
```jsx
import { useAppContext } from '../../context/useAppContext'
```

**From `components/NavBar.jsx`:**
```jsx
import { useAppContext } from '../context/useAppContext'
```

---

## Complete Component Template

```jsx
import { useAppContext } from '../context/useAppContext'
import { useEffect, useState } from 'react'

const MyComponent = () => {
  const { userAxios, user, isUserAuthenticated, loading } = useAppContext()
  const [data, setData] = useState(null)

  useEffect(() => {
    if (!isUserAuthenticated) return
    const fetch = async () => {
      try {
        const { data } = await userAxios.get('/api/endpoint')
        setData(data)
      } catch (err) {
        console.error(err)
      }
    }
    fetch()
  }, [userAxios, isUserAuthenticated])

  if (!isUserAuthenticated) return <p>Login required</p>
  if (loading) return <p>Loading...</p>

  return <div>{user.email}: {data}</div>
}

export default MyComponent
```

---

## Where to Find More

| Need | File |
|------|------|
| Quick start (5 min) | APPCONTEXT_QUICK_START.md |
| Quick lookup | APPCONTEXT_QUICK_REFERENCE.md |
| Full details | APPCONTEXT_SETUP.md |
| Component updates | APPCONTEXT_UPDATE_COMPONENTS.md |
| File structure | APPCONTEXT_FILE_STRUCTURE.md |
| Navigation | APPCONTEXT_DOCS_INDEX.md |

---

## Today's Goal

✅ Centralized state management  
✅ Automatic token injection  
✅ Transparent token refresh  
✅ Clean component code  
✅ Production-ready  

---

**Print this page or bookmark it!**  
**Most common questions answered on this one page.**

---

*Created: November 11, 2025*  
*Version: 1.0 (Production Ready)*
