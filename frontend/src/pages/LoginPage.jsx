import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import BlurCircle from '../components/BlurCircle'

const LoginPage = () => {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // handle input changes
  const handleChange = (e) => {
    setForm({ ...form, [e.target.id]: e.target.value })
  }

  // handle submit
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await axios.post("http://localhost:5000/auth/signin", form, {
  headers: { "Content-Type": "application/json" },
})


      // If signin is successful -> save token
      localStorage.setItem('token', res.data.token)
      localStorage.setItem("user", JSON.stringify(res.data.user));

      // Redirect to dashboard or homepage
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className='text-white h-[100vh] flex justify-center items-center bg-cover'
      style={{ backgroundImage: "url('../assets/backgroundImage.png')" }}
    >
      <BlurCircle top='0' right='-80px' />
      <div className='bg-slate-800 border border-slate-400 rounded-md p-8 shadow-lg backdrop-filter backdrop-blur-sm bg-slate-800/30 relative'>
        <h1 className='text-4xl font-bold text-center mb-6'>Login</h1>
        
        <form onSubmit={handleSubmit}>
          <div className='relative my-5'>
            <input
              id='email'
              type='email'
              value={form.email}
              onChange={handleChange}
              className='block w-72 py-2.3 px-0 text-sm text-white bg-transparent border-0  
              border-b-2 border-gray-300 appearance-none focus:outline-none 
              focus:ring-0 focus:text-white focus:border-blue-600 peer pb-2'
              placeholder=' '
              required
            />
            <label
              htmlFor='email'
              className='absolute text-sm text-white duration-300 transform 
              -translate-y-6 scale-75 top-1 -z-10 origin-[0] 
              peer-focus:left-0 peer-focus:text-blue-600 peer-placeholder-shown:scale-100 
              peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6'
            >
              Your Email
            </label>
          </div>

          <div className='relative my-5'>
            <input
              id='password'
              type='password'
              value={form.password}
              onChange={handleChange}
              className='block w-72 py-2.3 px-0 text-sm text-white bg-transparent border-0  
              border-b-2 border-gray-300 appearance-none focus:outline-none 
              focus:ring-0 focus:text-white focus:border-blue-600 peer pb-2'
              placeholder=' '
              required
            />
            <label
              htmlFor='password'
              className='absolute text-sm text-white duration-300 transform 
              -translate-y-6 scale-75 top-1 -z-10 origin-[0] 
              peer-focus:left-0 peer-focus:text-blue-600 peer-placeholder-shown:scale-100 
              peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6'
            >
              Password
            </label>
          </div>

          {error && <p className='text-red-500 text-sm'>{error}</p>}

          <div className='flex justify-between items-center'>
            <div className='flex gap-2 items-center'>
              <input type='checkbox' id='remember' />
              <label htmlFor='remember'>Remember Me</label>
            </div>
            <Link to='' className='text-blue-500'>Forgot Password?</Link>
          </div>

          <button
            className='w-full mb-4 text-[18px] mt-6 rounded-full bg-white text-emerald-800 
            hover:bg-emerald-600 hover:text-white py-2 transition-colors duration-300'
            type='submit'
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <div>
            <span className='m-4'>
              New Here? <Link className='text-blue-500' to='/register'>Create an Account</Link>
            </span>
          </div>
        </form>
      </div>
      <BlurCircle bottom='0' left='-80px' />
    </div>
  )
}

export default LoginPage













































