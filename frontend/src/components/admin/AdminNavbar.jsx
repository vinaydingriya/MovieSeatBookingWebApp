import React from 'react'
import { Link } from 'react-router-dom'


const AdminNavbar = () => {
  return (
    <div className='flex items-center justify-between px-6 md:px-10 h-16 border-b border-gray-300/30'>
        <Link to="/">
        <h1 className="text-5xl font-bold">
          Movie<span className="text-[var(--color-primary)]">House</span>
        </h1>
        </Link>
    </div>
  )
}

export default AdminNavbar