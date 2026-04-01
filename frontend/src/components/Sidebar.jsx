import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import authService from '../services/authService'

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 px-6 py-4 rounded-2xl text-lg transition-all ${
    isActive ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-900'
  }`

const Sidebar = () => {
  const { logout: contextLogout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await authService.logout()
      contextLogout()
      navigate('/login')
    } catch (err) {
      console.error(err)
      contextLogout()
      navigate('/login')
    }
  }

  return (
    <div className="w-72 bg-slate-950 text-white flex flex-col h-screen">
      <div className="p-8 border-b border-slate-800">
        <h1 className="text-3xl font-bold tracking-tighter">Hospital HR</h1>
        <p className="text-slate-400 text-sm mt-1">Admin Portal</p>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1">
        <NavLink to="/dashboard" className={linkClass}>
          Dashboard
        </NavLink>
        <NavLink to="/departments" className={linkClass}>
          Departments
        </NavLink>
        <NavLink to="/posts" className={linkClass}>
          Job Posts
        </NavLink>
        <NavLink to="/staff" className={linkClass}>
          Staff
        </NavLink>
        <NavLink to="/recruitment" className={linkClass}>
          Recruitment
        </NavLink>
        <NavLink to="/users" className={linkClass}>
          Users
        </NavLink>
      </nav>

      <div className="p-6 border-t border-slate-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-3 bg-red-600/10 hover:bg-red-600/20 text-red-400 py-4 rounded-2xl font-medium transition-all"
        >
          Logout
        </button>
      </div>
    </div>
  )
}

export default Sidebar
