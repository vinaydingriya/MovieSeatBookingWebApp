import React, { createContext, useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import adminAxios from '../api/adminAxios'
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

// Create AppContext
export const AppContext = createContext()

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL || 'http://localhost:5000'

export const AppProvider = ({ children })=> {

  const [isAdmin, setIsAdmin] = useState(false)
  const [shows, setShows] = useState([])
  const [favoriteMovies, setFavoriteMovies] = useState([])
  const image_base_url = import.meta.env.VITE_TMDB_IMAGE_BASE_URL;
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState(() => {
    try {
      const u = localStorage.getItem('user')
      return u ? JSON.parse(u) : null
    } catch (e) {
      console.error('Error parsing stored user:', e)
      return null
    }
  })

  const location = useLocation()
  const navigate = useNavigate()

  // Simple synchronous token getter (reads from localStorage)
  const getToken = useCallback(() => {
    // prefer admin token when user is on admin routes or admin flag is set
    const adminToken = localStorage.getItem('admin_token')
    const userToken = localStorage.getItem('token')
    if (isAdmin && adminToken) return adminToken
    return adminToken || userToken || null
  }, [isAdmin])

  const fetchIsAdmin = useCallback(async ()=>{
    try {
      // Only attempt admin check when an admin token exists. Don't use
      // regular user token to probe admin endpoints (avoids 401 noise).
      const adminToken = localStorage.getItem('admin_token')
      if (!adminToken) {
        setIsAdmin(false)
        return
      }

      // Use adminAxios which already handles auth headers and refresh
      const { data } = await adminAxios.get('/api/admin/is-admin')
      setIsAdmin(Boolean(data.isAdmin))

      if (!data.isAdmin && location.pathname.startsWith('/admin')) {
        navigate('/')
        toast.error('You are not authorized to access admin dashboard')
      }
    } catch (error) {
      // handle auth errors: clear admin tokens if unauthorized
      if (error.response?.status === 401) {
        localStorage.removeItem('admin_token')
        localStorage.removeItem('admin_refresh_token')
        localStorage.removeItem('admin')
        setIsAdmin(false)
        // do not clear regular user token here
        return
      }
      console.error(error)
    }
  }, [location.pathname, navigate])

  const fetchShows = async ()=>{
    try {
      const { data } = await axios.get('/api/show/all')
      if(data.success){
        setShows(data.shows)
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      console.error(error)
    }
  }

  const fetchFavoriteMovies = useCallback(async ()=>{
    try {
      const token = localStorage.getItem('token') || getToken()
      if (!token) {
        setFavoriteMovies([])
        return
      }

      const { data } = await axios.get('/api/user/favorites', {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (data && data.success) {
        setFavoriteMovies(Array.isArray(data.movies) ? data.movies : [])
      } else {
        setFavoriteMovies([])
      }
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token')
        setUser(null)
        setFavoriteMovies([])
        return
      }
      if (error.response?.status === 404) {
        setFavoriteMovies([])
        return
      }
      console.error('Failed to fetch favorite movies:', error)
    }
  }, [getToken])

  useEffect(()=>{
    fetchShows()
  },[])

  useEffect(()=>{
    if(user){
      fetchIsAdmin()
      fetchFavoriteMovies()
    }
  },[user, fetchIsAdmin, fetchFavoriteMovies])

  // Login user using backend /auth/signin
  const loginUser = useCallback(async (email, password) => {
    setLoading(true)
    try {
      const response = await axios.post('/auth/signin', { email, password }, { withCredentials: true })
      const { user: userData, token } = response.data

      // persist
      localStorage.setItem('user', JSON.stringify(userData))
      if (token) localStorage.setItem('token', token)
      setUser(userData)
      return response.data
    } finally {
      setLoading(false)
    }
  }, [])

  const registerUser = useCallback(async (userData) => {
    setLoading(true)
    try {
      const response = await axios.post('/auth/signup', userData)
      const { user: registeredUser, token } = response.data
      if (registeredUser) localStorage.setItem('user', JSON.stringify(registeredUser))
      if (token) localStorage.setItem('token', token)
      setUser(registeredUser)
      return response.data
    } finally {
      setLoading(false)
    }
  }, [])

  const logoutUser = useCallback(async () => {
    try {
      // call signout endpoint if available
      await axios.get('/auth/signout')
    } catch {
      // ignore
    } finally {
      localStorage.removeItem('user')
      localStorage.removeItem('token')
      setUser(null)
      setIsAdmin(false)
    }
  }, [])

  // Login admin using backend /admin/signin
  const loginAdmin = useCallback(async (email, password) => {
    setLoading(true)
    try {
      const response = await axios.post('/admin/signin', { email, password }, { withCredentials: true })
      const { admin: adminData, accessToken, refreshToken } = response.data

      // persist admin info and tokens
      if (adminData) localStorage.setItem('admin', JSON.stringify(adminData))
      if (accessToken) localStorage.setItem('admin_token', accessToken)
      if (refreshToken) localStorage.setItem('admin_refresh_token', refreshToken)

      // mark admin state
      setIsAdmin(true)

      // Optionally set user to admin object so components using `user` still work
      setUser(adminData)

      return response.data
    } finally {
      setLoading(false)
    }
  }, [])

  const logoutAdmin = useCallback(async () => {
    try {
      await axios.get('/admin/signout')
    } catch {
      // ignore
    } finally {
      localStorage.removeItem('admin')
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_refresh_token')
      setIsAdmin(false)
      setUser(null)
    }
  }, [])

  const value = {
    axios,
    adminAxios,
    fetchIsAdmin,
    user,
    setUser,
    getToken,
    navigate,
    isAdmin,
    shows,
    favoriteMovies,
    fetchFavoriteMovies,
    // Auth helpers
    loading,
    loginUser,
    loginAdmin,
    registerUser,
    logoutUser,
    logoutAdmin,
    image_base_url
  }

  return (
    <AppContext.Provider value = {value}>
      { children }
    </AppContext.Provider>
  )
}

// You can import and use this context via `useContext(AppContext)` or create a small hook if you prefer.