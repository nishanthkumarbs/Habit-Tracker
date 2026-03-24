import React from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, BarChart2, Plus, User, Trophy, Zap, Brain, Users, ShoppingBag, Layers } from 'lucide-react'
import './BottomNav.css'

const BottomNav = ({ onAddClick }) => {
  return (
    <nav className="bottom-nav">
      <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <LayoutDashboard size={24} />
        <span>Habits</span>
      </NavLink>

      <NavLink to="/bazaar" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <ShoppingBag size={24} />
        <span>Bazaar</span>
      </NavLink>
      <NavLink to="/coach" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <Brain size={24} />
        <span>Coach</span>
      </NavLink>
      
      <NavLink to="/challenges" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <Zap size={24} />
        <span>Quests</span>
      </NavLink>

      <NavLink to="/tribes" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <Users size={24} />
        <span>Tribes</span>
      </NavLink>

      <NavLink to="/rituals" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <Layers size={24} />
        <span>Rituals</span>
      </NavLink>

      <NavLink to="/skills" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <Zap size={24} />
        <span>Skills</span>
      </NavLink>

      <button 
        onClick={onAddClick}
        className="add-habit-nav-btn"
      >
        <Plus size={28} />
      </button>

      <NavLink to="/leaderboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <Trophy size={24} />
        <span>Ranks</span>
      </NavLink>
      <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
        <User size={24} />
        <span>Profile</span>
      </NavLink>
    </nav>
  )
}

export default BottomNav
