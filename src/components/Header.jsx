import React from 'react'
import { UserCircle } from 'lucide-react'
import FocusPlayer from './FocusPlayer'
import './Header.css'

const Header = ({ user }) => {
  return (
    <header className="header glass-blur">
      <div className="header-left">
        <FocusPlayer level={1} />
        <h1 className="header-title">HabitTracker</h1>
      </div>
      {user && (
        <div className="header-user-welcome">
          <UserCircle size={18} color="var(--accent-primary)" />
          <span className="header-username">
            {user.user_metadata?.full_name || user.email?.split('@')[0]}
          </span>
        </div>
      )}
    </header>
  )
}

export default Header
