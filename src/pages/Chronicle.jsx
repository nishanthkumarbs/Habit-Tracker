import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { ScrollText, Flame, Shield, Swords, Sparkles, TrendingUp } from 'lucide-react'
import { motion } from 'framer-motion'
import './Chronicle.css'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const Chronicle = ({ user }) => {
  const [logs, setLogs] = useState([])
  const [profile, setProfile] = useState({})
  const [habits, setHabits] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const [{ data: logData }, { data: profileData }, { data: habitData }] = await Promise.all([
      supabase.from('habit_logs').select('*, habits(name)').eq('user_id', user.id).order('completed_at'),
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('habits').select('*').eq('user_id', user.id)
    ])
    setLogs(logData || [])
    setProfile(profileData || {})
    setHabits(habitData || [])
    setLoading(false)
  }

  // ---- Yearly Heatmap ----
  const buildHeatmap = () => {
    const map = {}
    logs.forEach(l => { map[l.completed_at] = (map[l.completed_at] || 0) + 1 })
    return map
  }
  const heatmap = buildHeatmap()

  const today = new Date()
  const year = today.getFullYear()
  const days = []
  for (let m = 0; m < 12; m++) {
    const daysInMonth = new Date(year, m + 1, 0).getDate()
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      days.push({ dateStr, count: heatmap[dateStr] || 0, month: m })
    }
  }

  const getIntensity = (count) => {
    if (count === 0) return 'heat-0'
    if (count === 1) return 'heat-1'
    if (count === 2) return 'heat-2'
    if (count === 3) return 'heat-3'
    return 'heat-4'
  }

  // ---- Milestones ----
  const totalCompleted = logs.length
  const longestStreak = profile.longest_streak || 0
  const totalXp = profile.total_xp || 0
  const level = Math.floor(totalXp / 1000)
  const prestige = profile.prestige_level || 0
  const embers = profile.mythic_embers || 0

  const milestones = []
  if (totalCompleted >= 1) milestones.push({ icon: '⚔️', text: 'First Habit Conquered', date: logs[0]?.completed_at })
  if (totalCompleted >= 10) milestones.push({ icon: '🔥', text: '10 Habits Completed', date: logs[9]?.completed_at })
  if (totalCompleted >= 50) milestones.push({ icon: '🏅', text: '50 Habits Mastered', date: logs[49]?.completed_at })
  if (prestige >= 1) milestones.push({ icon: '🕊️', text: 'First Ascension Achieved', date: today.toISOString().split('T')[0] })
  if (embers >= 1) milestones.push({ icon: '⚡', text: 'Mythic Ember Collected', date: today.toISOString().split('T')[0] })

  if (loading) return <p style={{ padding: '2rem', textAlign: 'center' }}>Loading your legend...</p>

  return (
    <div className="fade-in chronicle-page">
      {/* Header */}
      <div className="chronicle-header glass-card">
        <ScrollText size={32} className="chronicle-scroll-icon" />
        <div>
          <h2 className="gradient-text">The Cosmic Chronicle</h2>
          <p style={{ fontSize: '0.85rem', opacity: 0.7 }}>Your legend, written in discipline.</p>
        </div>
        {prestige > 0 && <div className="prestige-title">⚡ Ascended × {prestige}</div>}
      </div>

      {/* Legend Stats */}
      <div className="legend-stat-grid">
        {[
          { icon: <TrendingUp size={20} />, label: 'Habits Done', value: totalCompleted },
          { icon: <Flame size={20} />, label: 'Best Streak', value: `${longestStreak}d` },
          { icon: <Sparkles size={20} />, label: 'Level', value: level },
          { icon: <Shield size={20} />, label: 'Embers', value: embers }
        ].map(s => (
          <div key={s.label} className="glass-card legend-stat">
            <div className="legend-stat-icon">{s.icon}</div>
            <div className="legend-stat-value">{s.value}</div>
            <div className="legend-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Yearly Heatmap */}
      <div className="glass-card heatmap-card">
        <h4 className="section-title"><Swords size={16} /> {year} Battle Record</h4>
        <div className="heatmap-months">
          {MONTHS.map(m => <span key={m} className="month-label">{m}</span>)}
        </div>
        <div className="heatmap-grid">
          {days.map(d => (
            <div
              key={d.dateStr}
              className={`heat-cell ${getIntensity(d.count)}`}
              title={`${d.dateStr}: ${d.count} habit(s)`}
            />
          ))}
        </div>
        <div className="heat-legend">
          <span>Less</span>
          {['heat-0','heat-1','heat-2','heat-3','heat-4'].map(c => <div key={c} className={`heat-cell ${c}`} />)}
          <span>More</span>
        </div>
      </div>

      {/* Life Timeline */}
      <div className="glass-card timeline-card">
        <h4 className="section-title"><ScrollText size={16} /> Hero's Timeline</h4>
        {milestones.length === 0 ? (
          <p style={{ textAlign: 'center', opacity: 0.5, padding: '2rem', fontSize: '0.85rem' }}>
            Complete habits to unlock your first milestone!
          </p>
        ) : (
          <div className="timeline">
            {milestones.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="timeline-item"
              >
                <div className="timeline-dot">{m.icon}</div>
                <div className="timeline-content">
                  <div className="timeline-text">{m.text}</div>
                  <div className="timeline-date">{m.date}</div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Chronicle
