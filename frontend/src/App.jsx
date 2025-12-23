import React from 'react'
import { Route, Routes, useLocation, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import Movies from './pages/Movies'
import MovieDetails from './pages/MovieDetails'
import SeatLayout from './pages/SeatLayout'
import MyBookings from './pages/MyBookings'
import Favorite from './pages/Favorite'
import NavBar from './components/NavBar'
import { Toaster } from 'react-hot-toast'
import Footer from './components/Footer'
import LoginPage from './pages/LoginPage'
import AdminLoginPage from './pages/AdminLoginPage'
import RegisterPage from './pages/RegisterPage'
import PrivateRoute from './routes/PrivateRoute'
import AdminPrivateRoute from './routes/AdminPrivateRoute'
import Layout from './pages/admin/Layout'
import Dashboard from './pages/admin/Dashboard'
import AddShows from './pages/admin/AddShows'
import ListShows from './pages/admin/ListShows'
import ListBookings from './pages/admin/ListBookings'
import { useAppContext } from './context/useAppContext'
import Loading from './components/Loading'

const App = () => {
  const isAdminRoute = useLocation().pathname.startsWith('/admin')
  const isLogin = useLocation().pathname.startsWith('/auth/login')
  const isAdminLogin = useLocation().pathname.startsWith('/admin/login')
  const isSignup = useLocation().pathname.startsWith('/register')

  const { user } = useAppContext()

  return (
    <>
      <Toaster/>
      {!isAdminRoute && !isLogin && !isAdminLogin && !isSignup && <NavBar/>}

      <Routes>
        <Route path='/' element={<Home/>}  />
        <Route path='/auth/login' element={<LoginPage/>} />
        <Route path='/admin/login' element={<AdminLoginPage/>} />
        <Route path='register' element={<RegisterPage/>} />
        <Route path='/movies' element={<Movies/>}  />
        <Route path='/movies/:id' element={<MovieDetails/>}  />
        <Route path='/movies/:id/:date' element={<SeatLayout/>}  />
        <Route path='/my-bookings' element={<MyBookings/>} />
        <Route path='/loading/:nextUrl' element={<Loading/>} />

        <Route path='/favorite' element={<Favorite/>} />
        <Route path='/admin/*' element={user ? <Layout/> : <Navigate to="/admin/login" replace /> }>
          <Route index element={<Dashboard/>}/>    
          <Route path='add-shows' element={<AddShows/>}/>    
          <Route path='list-shows' element={<ListShows/>}/>    
          <Route path='list-bookings' element={<ListBookings/>}/>    

        </Route>
        



        {/* Protected Routes */}
        <Route 
          path='/my-bookings' 
          element={
            <PrivateRoute>
              <MyBookings/>
            </PrivateRoute>
          } 
        />
        <Route 
          path='/favorite' 
          element={
            <PrivateRoute>
              <Favorite/>
            </PrivateRoute>
          } 
        />
      </Routes>

      {!isAdminRoute && !isLogin && !isAdminLogin && !isSignup && <Footer/>}
    </>
  )
}

export default App