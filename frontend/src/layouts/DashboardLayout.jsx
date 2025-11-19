import React, { useContext } from 'react'
import { UserContext } from '../context/userContext'
import Navbar from './Navbar'

const DashboardLayout = ({children}) => {
  const { user } = useContext(UserContext)
  const isAdmin = typeof window !== 'undefined' && localStorage.getItem('isAdmin') === 'true'

  return (
    <div className="bg-yellow-50 min-h-screen text-black">
      <Navbar />

      {(user || isAdmin) && <div>{children}</div>}
    </div>
  )
}

export default DashboardLayout
