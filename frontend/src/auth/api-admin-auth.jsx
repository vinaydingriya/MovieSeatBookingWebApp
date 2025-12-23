const adminSignin = async (admin) => {
  try {
    let response = await fetch('http://localhost:5000/admin/signin', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify(admin)
    })
    return await response.json()
  } catch(err) {
    console.log(err)
  }
}

const adminSignout = async () => {
  try {
    let response = await fetch('http://localhost:5000/admin/signout/', { method: 'GET' })
    return await response.json()
  } catch(err) {
    console.log(err)
  }
}

// Refresh admin token
const refreshAdminToken = async () => {
  try {
    const refreshToken = localStorage.getItem('admin_refresh_token')
    
    if (!refreshToken) {
      console.log('No refresh token available')
      return null
    }

    let response = await fetch('http://localhost:5000/admin/refresh-token', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({ refreshToken })
    })

    const data = await response.json()
    
    if (response.ok && data.accessToken) {
      // Update token in localStorage
      localStorage.setItem('admin_token', data.accessToken)
      return data.accessToken
    } else {
      // Refresh token failed or expired
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_refresh_token')
      localStorage.removeItem('admin')
      return null
    }
  } catch(err) {
    console.log('Token refresh error:', err)
    return null
  }
}

export { adminSignin, adminSignout, refreshAdminToken }
