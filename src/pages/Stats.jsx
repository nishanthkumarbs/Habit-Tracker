import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Radar, RadarChart, PolarGrid, PolarAngleAxis
} from 'recharts'
import { startOfMonth, endOfMonth, eachDayOfInterval, format, isSameDay, subMonths, addMonths } from 'date-fns'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Activity, Calendar as CalendarIcon, MessageCircle, Brain, Target, Zap, Shield, Star, Book, ArrowRight } from 'lucide-react'
import Heatmap from '../components/Heatmap'
import './Stats.css'

const Stats = ({ user }) => {
  const [logs, setLogs] = useState([])
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())

  useEffect(() => {
    const fetchLogs = async () => {
      const { data } = await supabase
        .from('habit_logs')
        .select('*, habits(name, color, icon_name, target_number, unit, category)')
        .eq('user_id', user.id)
      
      if (data) setLogs(data)
    }
    fetchLogs()
  }, [user.id])

  const last7Days = [...Array(7)].map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const dateStr = d.toISOString().split('T')[0]
    const dayName = format(d, 'EEE')
    const count = logs.filter(l => l.completed_at === dateStr).length
    return { name: dayName, count }
  })

  // Category Mastery Logic
  const categories = ['Health', 'Growth', 'Mind', 'Work', 'Social', 'Other']
  const masteryData = categories.map(cat => {
    const count = logs.filter(l => l.habits?.category === cat).length
    const level = Math.floor(count / 10) + 1
    const progress = ((count % 10) / 10) * 100
    const titles = ['Novice', 'Apprentice', 'Practitioner', 'Adherent', 'Specialist', 'Expert', 'Master', 'Grandmaster', 'Legend', 'Ascended']
    return {
      cat,
      level,
      progress,
      title: titles[Math.min(level - 1, titles.length - 1)],
      count
    }
  })

  const generateInsights = () => {
    if (logs.length < 5) return "Keep tracking for a few more days to unlock personalized AI insights! 🚀"
    
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    const dayStats = [0,0,0,0,0,0,0]
    logs.forEach(l => {
      const day = new Date(l.completed_at).getDay()
      dayStats[day]++
    })
    
    const bestDayIdx = dayStats.indexOf(Math.max(...dayStats))
    const bestDay = dayNames[bestDayIdx]
    
    const cats = logs.reduce((acc, l) => {
      const cat = l.habits?.category || 'General'
      acc[cat] = (acc[cat] || 0) + 1
      return acc
    }, {})
    const sortedCats = Object.entries(cats).sort((a,b) => b[1] - a[1])
    const topCat = sortedCats[0]?.[0] || 'Health'

    return `You're unstoppable on **${bestDay}s**! 🏆 Your peak productivity also lies in **${topCat}** habits. Try scheduling your hardest tasks for your peak days!`
  }

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })

  const selectedDateLogs = logs.filter(l => l.completed_at === selectedDate.toISOString().split('T')[0])

  return (
    <div className="fade-in">
      <div className="glass-card ai-insight-card">
        <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.8rem', color: 'var(--accent-primary)' }}>
          <Brain size={18} /> AI Smart Insight
        </h4>
        <p style={{ fontSize: '0.95rem', lineHeight: '1.5', color: 'var(--text-primary)' }} dangerouslySetInnerHTML={{ __html: generateInsights() }} />
      </div>

      <div className="glass-card" style={{ marginBottom: '2rem' }}>
        <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Activity size={18} color="var(--accent-primary)" /> Consistency Heatmap
        </h4>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Overall activity density over the last 365 days.</p>
        <Heatmap logs={logs} />
      </div>

       <div className="glass-card">
        <h4 style={{ fontSize: '1rem', color: 'var(--accent-tertiary)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
           <Shield size={18} /> Category Mastery
        </h4>
        <div className="mastery-card-grid">
           {masteryData.map(m => (
             <div key={m.cat} className="glass-card mastery-mini-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: '700' }}>{m.cat}</span>
                  <span className="mastery-tag" style={{ color: 'var(--warning)' }}>Lvl {m.level}</span>
                </div>
                <div className="mastery-progress-bar">
                   <div style={{ width: `${m.progress}%`, height: '100%', background: 'var(--accent-primary)' }} />
                </div>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>{m.title}</span>
             </div>
           ))}
        </div>
      </div>

      <Link to="/lore" className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.2rem', textDecoration: 'none', color: 'white', marginBottom: '2rem', border: '1px solid var(--accent-primary)' }}>
         <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <Book color="var(--accent-primary)" size={24} />
            <div>
               <h4 style={{ fontSize: '0.9rem', fontWeight: '700' }}>The Knowledge Base</h4>
               <p style={{ fontSize: '0.7rem', opacity: 0.7 }}>Unlock the secret lore of your Habit Journey.</p>
            </div>
         </div>
         <ArrowRight size={18} opacity={0.5} />
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '2rem 0 1.5rem' }}>
        <CalendarIcon size={20} color="var(--accent-primary)" />
        <h3 style={{ fontSize: '1.2rem' }}>History Calendar</h3>
      </div>

      <div className="glass-card calendar-card">
        <div className="calendar-header">
          <h4 style={{ fontSize: '1.1rem' }}>{format(currentMonth, 'MMMM yyyy')}</h4>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: 'white', padding: '0.4rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
            >
              <ChevronLeft size={20} />
            </button>
            <button 
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: 'white', padding: '0.4rem', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div className="calendar-grid">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <span key={`${d}-${i}`} className="calendar-day-label">{d}</span>
          ))}
          {days.map(day => {
            const dateStr = day.toISOString().split('T')[0]
            const dayLogs = logs.filter(l => l.completed_at === dateStr)
            const isSelected = isSameDay(day, selectedDate)
            const isToday = isSameDay(day, new Date())
            
            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDate(day)}
                className={`calendar-day-btn ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
              >
                {day.getDate()}
                {dayLogs.length > 0 && !isSelected && (
                   <div className="calendar-dot" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={selectedDate.toISOString()}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card log-detail-card"
        >
          <h4 style={{ marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
            {format(selectedDate, 'MMMM d, yyyy')}
          </h4>
          {selectedDateLogs.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', padding: '1rem' }}>
              No activities logged for this day.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {selectedDateLogs.map(log => (
                <div key={log.id} className="log-item">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: '600', color: log.habits?.color }}>{log.habits?.name}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {log.current_value} / {log.habits?.target_number} {log.habits?.unit}
                    </span>
                  </div>
                  {log.note && (
                    <div className="log-note">
                      <MessageCircle size={14} style={{ marginTop: '2px' }} />
                      <p style={{ fontStyle: 'italic', color: 'var(--text-secondary)' }}>"{log.note}"</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default Stats
