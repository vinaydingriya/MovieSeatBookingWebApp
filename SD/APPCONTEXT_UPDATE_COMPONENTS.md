# 📝 How to Update Components to Use AppContext

## Overview
Convert your existing components from using direct `axios` calls to using the centralized `AppContext`.

---

## Step-by-Step Guide

### Step 1: Remove Direct Axios Import
**Before:**
```jsx
import axios from 'axios'
```

**After:**
```jsx
import { useAppContext } from '../context/useAppContext'
```

---

### Step 2: Add Context Hook
**Before:**
```jsx
const MyComponent = () => {
  // No context
}
```

**After:**
```jsx
const MyComponent = () => {
  const { userAxios, adminAxios, user, admin, getToken } = useAppContext()
  // Now you can use context values
}
```

---

### Step 3: Replace Axios Calls

#### For User Components (use `userAxios`)

**Before:**
```jsx
const fetchData = async () => {
  try {
    const response = await axios.get(
      'http://localhost:5000/api/endpoint',
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      }
    )
    setData(response.data)
  } catch (error) {
    setError(error.message)
  }
}
```

**After:**
```jsx
const fetchData = async () => {
  try {
    const response = await userAxios.get('/api/endpoint')
    setData(response.data)
  } catch (error) {
    setError(error.message)
  }
}
```

#### For Admin Components (use `adminAxios`)

**Before:**
```jsx
const fetchAdminData = async () => {
  try {
    const response = await axios.get(
      'http://localhost:5000/api/admin/endpoint',
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('admin_token')}`
        }
      }
    )
    setData(response.data)
  } catch (error) {
    setError(error.message)
  }
}
```

**After:**
```jsx
const fetchAdminData = async () => {
  try {
    const response = await adminAxios.get('/api/admin/endpoint')
    setData(response.data)
  } catch (error) {
    setError(error.message)
  }
}
```

---

## Real Examples

### Example 1: RegisterPage.jsx

**Before:**
```jsx
import React, { useState } from 'react'
import axios from 'axios'

const RegisterPage = () => {
  const [form, setForm] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await axios.post(
        'http://localhost:5000/auth/signup',
        form,
        { headers: { 'Content-Type': 'application/json' } }
      )
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      // Redirect
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Form JSX */}
    </form>
  )
}
```

**After:**
```jsx
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/useAppContext'

const RegisterPage = () => {
  const navigate = useNavigate()
  const { registerUser, loading } = useAppContext()
  const [form, setForm] = useState({})
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await registerUser(form)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed')
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Form JSX */}
    </form>
  )
}
```

**Changes:**
- ✅ Removed `axios` import, added `useAppContext`
- ✅ Removed local `loading` state, used context's `loading`
- ✅ Used `registerUser()` from context
- ✅ No need to manually save tokens (context handles it)
- ✅ Removed hardcoded URL

---

### Example 2: Dashboard.jsx (Admin)

**Before:**
```jsx
import React, { useEffect, useState } from 'react'
import axios from 'axios'

const Dashboard = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('admin_token')
        const res = await axios.get(
          'http://localhost:5000/api/admin/dashboard',
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        )
        setStats(res.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>

  return (
    <div>
      <h1>Dashboard</h1>
      {/* Display stats */}
    </div>
  )
}
```

**After:**
```jsx
import React, { useEffect, useState } from 'react'
import { useAppContext } from '../context/useAppContext'

const Dashboard = () => {
  const { adminAxios } = useAppContext()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await adminAxios.get('/api/admin/dashboard')
        setStats(res.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [adminAxios])

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>

  return (
    <div>
      <h1>Dashboard</h1>
      {/* Display stats */}
    </div>
  )
}
```

**Changes:**
- ✅ Removed `axios` import, added `useAppContext`
- ✅ Used `adminAxios` instead of creating headers
- ✅ Removed hardcoded URL
- ✅ Removed manual token retrieval
- ✅ Changed path from full URL to relative path

---

### Example 3: ListShows.jsx (Admin)

**Before:**
```jsx
import React, { useEffect, useState } from 'react'
import axios from 'axios'

const ListShows = () => {
  const [shows, setShows] = useState([])

  const fetchShows = async () => {
    try {
      const token = localStorage.getItem('admin_token')
      const { data } = await axios.get(
        'http://localhost:5000/api/show/all',
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      )
      setShows(data.shows)
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const deleteShow = async (showId) => {
    try {
      const token = localStorage.getItem('admin_token')
      await axios.delete(
        `http://localhost:5000/api/show/${showId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      )
      fetchShows()
    } catch (error) {
      console.error('Error:', error)
    }
  }

  useEffect(() => {
    fetchShows()
  }, [])

  return (
    <div>
      {shows.map(show => (
        <div key={show._id}>
          <p>{show.title}</p>
          <button onClick={() => deleteShow(show._id)}>Delete</button>
        </div>
      ))}
    </div>
  )
}
```

**After:**
```jsx
import React, { useEffect, useState } from 'react'
import { useAppContext } from '../context/useAppContext'

const ListShows = () => {
  const { adminAxios } = useAppContext()
  const [shows, setShows] = useState([])

  const fetchShows = async () => {
    try {
      const { data } = await adminAxios.get('/api/show/all')
      setShows(data.shows)
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const deleteShow = async (showId) => {
    try {
      await adminAxios.delete(`/api/show/${showId}`)
      fetchShows()
    } catch (error) {
      console.error('Error:', error)
    }
  }

  useEffect(() => {
    fetchShows()
  }, [adminAxios])

  return (
    <div>
      {shows.map(show => (
        <div key={show._id}>
          <p>{show.title}</p>
          <button onClick={() => deleteShow(show._id)}>Delete</button>
        </div>
      ))}
    </div>
  )
}
```

**Changes:**
- ✅ Removed `axios` import, added `useAppContext`
- ✅ Removed manual token retrieval from both GET and DELETE
- ✅ Removed hardcoded URLs
- ✅ Changed paths to relative paths
- ✅ Token automatically added by interceptor

---

### Example 4: ListBookings.jsx (Admin)

**Before:**
```jsx
import React, { useEffect, useState } from 'react'
import axios from 'axios'

const ListBookings = () => {
  const [bookings, setBookings] = useState([])

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('admin_token')
      const { data } = await axios.get(
        'http://localhost:5000/api/booking/all',
        {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )
      setBookings(data.bookings)
    } catch (error) {
      console.error('Fetch error:', error)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  return (
    <div>
      <h1>Bookings</h1>
      {bookings.map(booking => (
        <div key={booking._id}>
          <p>{booking.user}</p>
          <p>{booking.total}</p>
        </div>
      ))}
    </div>
  )
}
```

**After:**
```jsx
import React, { useEffect, useState } from 'react'
import { useAppContext } from '../context/useAppContext'

const ListBookings = () => {
  const { adminAxios } = useAppContext()
  const [bookings, setBookings] = useState([])

  const fetchBookings = async () => {
    try {
      const { data } = await adminAxios.get('/api/booking/all')
      setBookings(data.bookings)
    } catch (error) {
      console.error('Fetch error:', error)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [adminAxios])

  return (
    <div>
      <h1>Bookings</h1>
      {bookings.map(booking => (
        <div key={booking._id}>
          <p>{booking.user}</p>
          <p>{booking.total}</p>
        </div>
      ))}
    </div>
  )
}
```

**Changes:**
- ✅ Simplified API call (removed manual headers)
- ✅ Removed token from localStorage
- ✅ Changed URL to relative path
- ✅ Removed Content-Type header (not needed)

---

## Common Patterns to Update

### POST Request
**Before:**
```jsx
await axios.post('http://localhost:5000/api/endpoint', data, {
  headers: { Authorization: `Bearer ${token}` }
})
```

**After:**
```jsx
await userAxios.post('/api/endpoint', data)
```

---

### PUT Request
**Before:**
```jsx
await axios.put('http://localhost:5000/api/endpoint/123', data, {
  headers: { Authorization: `Bearer ${token}` }
})
```

**After:**
```jsx
await userAxios.put('/api/endpoint/123', data)
```

---

### DELETE Request
**Before:**
```jsx
await axios.delete('http://localhost:5000/api/endpoint/123', {
  headers: { Authorization: `Bearer ${token}` }
})
```

**After:**
```jsx
await userAxios.delete('/api/endpoint/123')
```

---

## Benefits of Using AppContext

| Before | After |
|--------|-------|
| Manual token management | Automatic token injection |
| Manual 401 handling | Auto-refresh on 401 |
| Hardcoded URLs | Relative paths |
| Multiple axios imports | Single context hook |
| Scattered auth logic | Centralized auth |
| Manual logout | Automatic cleanup |
| Manual token storage | Context handles it |

---

## Checklist for Updates

When updating a component:

- [ ] Remove `import axios from 'axios'`
- [ ] Add `import { useAppContext } from '../context/useAppContext'`
- [ ] Add context hook: `const { userAxios, adminAxios } = useAppContext()`
- [ ] Replace `axios` with `userAxios` or `adminAxios`
- [ ] Remove hardcoded `http://localhost:5000`
- [ ] Remove manual `Authorization` headers
- [ ] Remove manual token retrieval from localStorage
- [ ] Update API paths to be relative (e.g., `/api/endpoint`)
- [ ] Test the component
- [ ] Verify no console errors

---

## Need Help?

See the detailed guides:
- `APPCONTEXT_SETUP.md` - Full AppContext documentation
- `APPCONTEXT_QUICK_REFERENCE.md` - Quick reference guide
- `JWT_REFRESH_IMPLEMENTATION.md` - Token refresh details

---

**Status: Ready for component updates! 🚀**
