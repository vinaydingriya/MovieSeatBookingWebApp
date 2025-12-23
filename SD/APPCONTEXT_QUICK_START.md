# ⚡ AppContext - 5-Minute Quick Start

## 🎯 What You Need to Know (Right Now)

Your app now has a **global state manager** for authentication. Use it in any component.

---

## 💥 3-Step Setup

### Step 1: Import Hook
```jsx
import { useAppContext } from '../context/useAppContext'
```

### Step 2: Get What You Need
```jsx
const { user, loginUser, userAxios } = useAppContext()
```

### Step 3: Use It!
```jsx
// Login
await loginUser('email', 'password')

// API call
const { data } = await userAxios.get('/api/movies')

// Check if logged in
if (user) { /* show user content */ }
```

---

## 🔥 Real Examples

### Login Component
```jsx
import { useAppContext } from '../context/useAppContext'

const LoginComponent = () => {
  const { loginUser, loading } = useAppContext()
  
  const handleLogin = async (email, password) => {
    try {
      await loginUser(email, password)
      // Redirected automatically by nav
    } catch (error) {
      // Show error
    }
  }
  
  return (
    <button onClick={() => handleLogin('user@email.com', 'pass')} disabled={loading}>
      {loading ? 'Logging in...' : 'Login'}
    </button>
  )
}
```

### API Call Component
```jsx
import { useAppContext } from '../context/useAppContext'
import { useEffect, useState } from 'react'

const MovieList = () => {
  const { userAxios } = useAppContext()
  const [movies, setMovies] = useState([])
  
  useEffect(() => {
    const fetch = async () => {
      // Token automatically added!
      const { data } = await userAxios.get('/api/movies')
      setMovies(data.movies)
    }
    fetch()
  }, [userAxios])
  
  return <div>{movies.map(m => <p key={m.id}>{m.title}</p>)}</div>
}
```

### Protected Component
```jsx
import { useAppContext } from '../context/useAppContext'
import { Navigate } from 'react-router-dom'

const Dashboard = () => {
  const { isUserAuthenticated, user } = useAppContext()
  
  if (!isUserAuthenticated) {
    return <Navigate to="/auth/login" />
  }
  
  return <div>Welcome, {user.email}!</div>
}
```

---

## 📦 What's Available

### For Users
```jsx
const {
  user,                    // { _id, email, ... } or null
  isUserAuthenticated,     // true/false
  loginUser,               // (email, password) → Promise
  registerUser,            // (userData) → Promise
  logoutUser,              // () → Promise
  refreshUserToken,        // () → Promise (manual refresh)
  userAxios,               // axios instance with auto-token
} = useAppContext()
```

### For Admins
```jsx
const {
  admin,                   // { _id, email, isAdmin, ... } or null
  isAdminAuthenticated,    // true/false
  loginAdmin,              // (email, password) → Promise
  logoutAdmin,             // () → Promise
  refreshAdminToken,       // () → Promise (manual refresh)
  adminAxios,              // axios instance with auto-token
} = useAppContext()
```

### General
```jsx
const {
  loading,                 // true/false (during auth ops)
  getToken,                // () → current token string
  getAxios,                // () → appropriate axios instance
  API_BASE_URL,            // "http://localhost:5000"
} = useAppContext()
```

---

## ✨ What's Automatic

You DON'T have to do these things anymore:

| Task | Before | After |
|------|--------|-------|
| Add token to requests | Manual headers | ✅ Automatic |
| Handle token expiry | Complex logic | ✅ Automatic |
| Retry failed requests | Write code | ✅ Automatic |
| Store tokens | localStorage calls | ✅ Automatic |
| Logout cleanup | Manual removal | ✅ Automatic |
| Error handling | Catch blocks | ✅ Automatic redirect |

---

## 🚨 Common Mistakes

### ❌ Wrong Import
```jsx
import { useAppContext } from '../context/AppContext'  // ❌ WRONG
```

### ✅ Right Import
```jsx
import { useAppContext } from '../context/useAppContext'  // ✅ RIGHT
```

---

### ❌ Forgetting to Import
```jsx
const MyComponent = () => {
  const { user } = useAppContext()  // ❌ undefined! Forgot import
}
```

### ✅ With Import
```jsx
import { useAppContext } from '../context/useAppContext'

const MyComponent = () => {
  const { user } = useAppContext()  // ✅ works!
}
```

---

### ❌ Using Outside Provider
```jsx
// In App.jsx BEFORE wrapping with AppContextProvider
<App />  // ❌ Error inside App!
```

### ✅ Inside Provider
```jsx
// In main.jsx - ALREADY DONE FOR YOU
<AppContextProvider>
  <App />  // ✅ All components can use context
</AppContextProvider>
```

---

### ❌ Using axios directly
```jsx
import axios from 'axios'
const res = await axios.get('http://localhost:5000/api/...')  // ❌ No token!
```

### ✅ Using from context
```jsx
import { useAppContext } from '../context/useAppContext'
const { userAxios } = useAppContext()
const res = await userAxios.get('/api/...')  // ✅ Token added!
```

---

## 🎯 Most Common Tasks

### Task: Login User
```jsx
const { loginUser } = useAppContext()
await loginUser('email@example.com', 'password123')
```

### Task: Logout User
```jsx
const { logoutUser } = useAppContext()
await logoutUser()
```

### Task: Make API Call
```jsx
const { userAxios } = useAppContext()
const { data } = await userAxios.get('/api/endpoint')
```

### Task: Check If Logged In
```jsx
const { isUserAuthenticated } = useAppContext()
if (isUserAuthenticated) { /* show user stuff */ }
```

### Task: Get Current User
```jsx
const { user } = useAppContext()
console.log(user.email)
```

### Task: Login Admin
```jsx
const { loginAdmin } = useAppContext()
await loginAdmin('admin@example.com', 'password')
```

### Task: Make Admin API Call
```jsx
const { adminAxios } = useAppContext()
const { data } = await adminAxios.get('/api/admin/endpoint')
```

---

## 🔍 Debugging (If Something's Wrong)

### Check 1: Are tokens stored?
```javascript
console.log(localStorage.token)        // Should have token
console.log(localStorage.admin_token)  // Should have admin token
```

### Check 2: Is user logged in?
```javascript
const { isUserAuthenticated, user } = useAppContext()
console.log('Auth:', isUserAuthenticated)
console.log('User:', user)
```

### Check 3: Check network tab
- Open DevTools → Network
- Make an API call
- Check if Authorization header is present
- Should see: `Authorization: Bearer eyJ...`

### Check 4: Clear and try again
```javascript
localStorage.clear()
location.reload()
// Try login again
```

---

## 📚 Need More Info?

| Topic | Document |
|-------|----------|
| All available methods | APPCONTEXT_SETUP.md |
| Quick examples | APPCONTEXT_QUICK_REFERENCE.md |
| Updating components | APPCONTEXT_UPDATE_COMPONENTS.md |
| File structure | APPCONTEXT_FILE_STRUCTURE.md |
| Big picture | APPCONTEXT_IMPLEMENTATION_SUMMARY.md |
| Navigation | APPCONTEXT_DOCS_INDEX.md |

---

## ✅ You're Ready!

You now know:
- ✅ How to import
- ✅ What methods are available
- ✅ How to use them
- ✅ What's automatic
- ✅ Common mistakes
- ✅ Where to find more info

**Start building!** 🚀

---

## 🎁 Bonus: Real Component Template

```jsx
import { useAppContext } from '../context/useAppContext'
import { useEffect, useState } from 'react'

const MyComponent = () => {
  const { userAxios, user, isUserAuthenticated } = useAppContext()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!isUserAuthenticated) return

    const fetch = async () => {
      try {
        // Token automatically added!
        const { data } = await userAxios.get('/api/endpoint')
        setData(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetch()
  }, [userAxios, isUserAuthenticated])

  if (!isUserAuthenticated) return <p>Please login</p>
  if (loading) return <p>Loading...</p>
  if (error) return <p>Error: {error}</p>

  return (
    <div>
      <h1>Hello, {user.email}</h1>
      <p>{JSON.stringify(data)}</p>
    </div>
  )
}

export default MyComponent
```

Copy this template and customize! 🎯

---

**Time to read this**: 5 minutes  
**Time to implement**: < 1 minute  
**Time to master**: 1 hour  

**Let's go!** 💪
