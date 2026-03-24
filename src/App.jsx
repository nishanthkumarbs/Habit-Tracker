import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './lib/supabase'

// Pages (Placeholder components)
import Dashboard from './pages/Dashboard'
import Auth from './pages/Auth'
import Stats from './pages/Stats'
import Profile from './pages/Profile'
import Leaderboard from './pages/Leaderboard'
import Challenges from './pages/Challenges'
import AICoach from './pages/AICoach'
import Tribes from './pages/Tribes'
import Bazaar from './pages/Bazaar'
import WorldLore from './pages/WorldLore'
import UserProfile from './pages/UserProfile'
import Rituals from './pages/Rituals'
import PetSanctuary from './pages/PetSanctuary'
import SkillTree from './pages/SkillTree'
import Ascension from './pages/Ascension'
import Chronicle from './pages/Chronicle'

// Components
import BottomNav from './components/BottomNav'
import Header from './components/Header'
import AddHabitModal from './components/AddHabitModal'
import { ThemeProvider } from './context/ThemeContext'

function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  const refreshHabits = () => setRefreshKey(prev => prev + 1)

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <ThemeProvider>
      <Router>
        <div className="app-container">
          {!session ? (
            <Auth />
          ) : (
            <>
              <Header user={session.user} />
              <Routes>
                <Route path="/" element={<Dashboard user={session.user} key={refreshKey} />} />
                <Route path="/stats" element={<Stats user={session.user} />} />
                <Route path="/leaderboard" element={<Leaderboard user={session.user} />} />
                <Route path="/coach" element={<AICoach user={session.user} />} />
                <Route path="/challenges" element={<Challenges user={session.user} />} />
                <Route path="/tribes" element={<Tribes user={session.user} />} />
                <Route path="/bazaar" element={<Bazaar user={session.user} />} />
                <Route path="/rituals" element={<Rituals user={session.user} />} />
                <Route path="/pets" element={<PetSanctuary user={session.user} />} />
                <Route path="/skills" element={<SkillTree user={session.user} />} />
                <Route path="/ascension" element={<Ascension user={session.user} />} />
                <Route path="/chronicle" element={<Chronicle user={session.user} />} />
                <Route path="/lore" element={<WorldLore user={session.user} />} />
                <Route path="/user/:userId" element={<UserProfile user={session.user} />} />
                <Route path="/profile" element={<Profile user={session.user} />} />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
              <BottomNav onAddClick={() => setIsModalOpen(true)} />
              <AddHabitModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onHabitAdded={refreshHabits}
                user={session.user}
              />
            </>
          )}
        </div>
      </Router>
    </ThemeProvider>
  )
}


export default App
