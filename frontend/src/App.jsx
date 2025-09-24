import React from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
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
import RegisterPage from './pages/RegisterPage'
import PrivateRoute from './routes/PrivateRoute'

const App = () => {
  const isAdminRoute = useLocation().pathname.startsWith('/admin')
  const isLogin = useLocation().pathname.startsWith('/auth/login')
  const isSignup = useLocation().pathname.startsWith('/register')

  return (
    <>
      <Toaster/>
      {!isAdminRoute && !isLogin && !isSignup && <NavBar/>}

      <Routes>
        <Route path='/' element={<Home/>}  />
        <Route path='/auth/login' element={<LoginPage/>} />
        <Route path='register' element={<RegisterPage/>} />
        <Route path='/movies' element={<Movies/>}  />
        <Route path='/movies/:id' element={<MovieDetails/>}  />
        <Route path='/movies/:id/:date' element={<SeatLayout/>}  />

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

      {!isAdminRoute && !isLogin  && !isSignup && <Footer/>}
    </>
  )
}

export default App
