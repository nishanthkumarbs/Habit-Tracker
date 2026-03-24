import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { LogOut, Award, Moon, Sun, Download, ShieldCheck, Bell, BellOff, Palette, Volume2, VolumeX, Trophy, Heart } from 'lucide-react'
import { getLevel, getXPForNextLevel } from '../lib/utils'
import { useTheme } from '../context/ThemeContext'
import { motion, AnimatePresence } from 'framer-motion'
import AchievementGallery from '../components/AchievementGallery'
import AvatarCustomizer from '../components/AvatarCustomizer'
import './Profile.css'

const Profile = ({ user }) => {
  const [logs, setLogs] = useState([])
  const [habits, setHabits] = useState([])
  const [showGallery, setShowGallery] = useState(false)
  const [followsCount, setFollowsCount] = useState(0)
  const [profile, setProfile] = useState({ avatar_data: { skin: '#6366f1' } })
  const { theme, toggleTheme, accentColor, setAccentColor, soundEnabled, setSoundEnabled } = useTheme()

  useEffect(() => {
    const fetchData = async () => {
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (profileData) setProfile(profileData)
      const { data: logData } = await supabase
        .from('habit_logs')
        .select('*, habits(name, category)')
        .eq('user_id', user.id)
      
      const { data: habitData } = await supabase
        .from('habits')
        .select('*')
        .eq('user_id', user.id)

      const { count } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('follower_id', user.id)

      if (logData) setLogs(logData)
      if (habitData) setHabits(habitData)
      if (count !== null) setFollowsCount(count)
    }
    fetchData()
  }, [user.id])

  const totalXp = logs.length * 50
  const level = getLevel(totalXp)
  const nextLevelXp = getXPForNextLevel(level)
  const currentLevelBaseXp = getXPForNextLevel(level - 1)
  const progress = ((totalXp - currentLevelBaseXp) / (nextLevelXp - currentLevelBaseXp)) * 100

  // Logic to determine unlocked achievements
  const unlockedIds = []
  if (totalXp >= 100) unlockedIds.push('early_bird') // Mock logic for demo
  if (level >= 1) unlockedIds.push('streak_7')
  if (followsCount >= 1) unlockedIds.push('social_star')
  if (logs.some(l => l.note)) unlockedIds.push('note_writer')

  const handleExportCSV = () => {
    const headers = ['Habit Name', 'Category', 'Completed At', 'Status']
    const rows = logs.map(log => [
      log.habits?.name || 'Unknown',
      log.habits?.category || 'Lifestyle',
      log.completed_at,
      log.status
    ])

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n")
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `habit_tracker_export_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  const accentColors = [
    { name: 'Indigo', value: '#6366f1' },
    { name: 'Rose', value: '#f43f5e' },
    { name: 'Emerald', value: '#10b981' },
    { name: 'Amber', value: '#f59e0b' },
    { name: 'Cyan', value: '#06b6d4' },
    { name: 'Violet', value: '#8b5cf6' }
  ]

  return (
    <div className="fade-in">
      <div className="profile-header">
        <div className="profile-avatar">
          {user?.email?.[0].toUpperCase()}
        </div>
        <h3 style={{ fontSize: '1.2rem' }}>{user?.email}</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Level {level} Habit Enthusiast</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="glass-card stats-card" onClick={() => window.location.href='/pets'} style={{ cursor: 'pointer', border: '1px solid var(--accent-primary)' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ fontSize: '2rem' }}>🦊</div>
                <div>
                  <h4 style={{ margin: 0 }}>Pet Sanctuary</h4>
                  <p style={{ margin: 0, fontSize: '0.7rem', opacity: 0.7 }}>Level up your companions</p>
                </div>
             </div>
          </div>

          <div className="glass-card stats-card" onClick={() => window.location.href='/chronicle'} style={{ cursor: 'pointer', border: '1px solid var(--accent-secondary)', marginTop: '1rem' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ fontSize: '2rem' }}>📜</div>
                <div>
                  <h4 style={{ margin: 0 }}>View Hero Chronicle</h4>
                  <p style={{ margin: 0, fontSize: '0.7rem', opacity: 0.7 }}>Your epic history and milestones</p>
                </div>
             </div>
          </div>
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Award size={20} color="var(--warning)" />
              <span style={{ fontWeight: '600' }}>Total XP: {totalXp}</span>
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Next: {nextLevelXp} XP</span>
          </div>
          <div className="xp-progress-bar">
            <div className="xp-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <button 
            onClick={() => setShowGallery(!showGallery)}
            style={{ 
              width: '100%', 
              marginTop: '1.5rem', 
              background: 'rgba(255, 255, 255, 0.03)', 
              border: '1px solid var(--surface-border)', 
              color: 'white', 
              padding: '0.6rem', 
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            <Trophy size={18} color="var(--warning)" />
            {showGallery ? 'Hide Achievement Gallery' : 'View Achievement Gallery'}
          </button>

          <AnimatePresence>
            {showGallery && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                <AchievementGallery unlockedIds={unlockedIds} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {profile.avatar_data && (
          <AvatarCustomizer 
            profile={{ ...user, id: user.id, avatar_data: profile.avatar_data }} 
            onUpdate={(newAvatar) => setProfile({ ...profile, avatar_data: newAvatar })} 
          />
        )}

        <div className="glass-card">
          <h4 style={{ marginBottom: '1.2rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Palette size={18} color="var(--accent-primary)" /> Signature Style
          </h4>
          <div className="accent-color-grid">
            {accentColors.map(c => (
              <button
                key={c.value}
                onClick={() => setAccentColor(c.value)}
                className={`accent-btn ${accentColor === c.value ? 'active' : ''}`}
                style={{ background: c.value }}
              />
            ))}
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
              <span>Audio Feedback</span>
            </div>
            <button 
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="switch-track"
              style={{ background: soundEnabled ? 'var(--accent-primary)' : '#cbd5e1' }}
            >
              <div className="switch-thumb" style={{ left: soundEnabled ? '22px' : '2px' }} />
            </button>
          </div>
        </div>

        <div className="glass-card">
          <h4 style={{ marginBottom: '1.2rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Heart size={18} color="#f43f5e" /> Pet Companion
          </h4>
          <button onClick={() => window.location.href='/pets'} className="btn-primary" style={{ width: '100%', padding: '0.8rem' }}>
            Visit Pet Sanctuary
          </button>
        </div>

        <div className="glass-card">
          <h4 style={{ marginBottom: '1rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={18} color="var(--accent-tertiary)" /> Data & Privacy
          </h4>
          <button onClick={handleExportCSV} className="export-btn">
            <Download size={18} /> Export Data (CSV)
          </button>
        </div>

        <button 
          onClick={toggleTheme}
          className="glass-card" 
          style={{ display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between', textAlign: 'left', border: 'none', cursor: 'pointer', color: 'var(--text-primary)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
            <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
          </div>
          <div className="switch-track" style={{ background: theme === 'dark' ? 'var(--accent-primary)' : '#cbd5e1' }}>
            <div className="switch-thumb" style={{ left: theme === 'dark' ? '22px' : '2px' }} />
          </div>
        </button>

        <button onClick={handleLogout} className="glass-card logout-btn">
          <LogOut size={20} />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  )
}

export default Profile
