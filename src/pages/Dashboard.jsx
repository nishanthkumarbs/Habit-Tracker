import React, { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { Check, Flame, TrendingUp, Trash2, Activity, Heart, Book, Coffee, Dumbbell, Code, Star, Award, Plus, Minus, MessageSquare, Save, Map as MapIcon } from 'lucide-react'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
import confetti from 'canvas-confetti'
import { calculateStreak, isHabitScheduledForToday, calculateIndividualStreak } from '../lib/utils'
import { useTheme } from '../context/ThemeContext'
import AdventureMap from '../components/AdventureMap'
import NightlyReflection from '../components/NightlyReflection'
import './Dashboard.css'

const Dashboard = ({ user }) => {
  const [habits, setHabits] = useState([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState('list') // 'list' or 'adventure'
  const [profile, setProfile] = useState({})
  const [showReflection, setShowReflection] = useState(false)
  const { soundEnabled } = useTheme()

  useEffect(() => {
    fetchHabits()
    loadProfile()
  }, [])

  const loadProfile = async () => {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    if (data) setProfile(data)
  }

  const playSound = useCallback((type) => {
    if (!soundEnabled) return
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
    
    // Resume context if suspended (browser policy)
    if (audioCtx.state === 'suspended') {
      audioCtx.resume()
    }
    const osc = audioCtx.createOscillator()
    const gain = audioCtx.createGain()

    if (type === 'success') {
      osc.type = 'sine'
      osc.frequency.setValueAtTime(440, audioCtx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.1)
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2)
    } else if (type === 'fanfare') {
      osc.type = 'square'
      osc.frequency.setValueAtTime(523.25, audioCtx.currentTime)
      osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1)
      osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.2)
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4)
    }

    osc.connect(gain)
    gain.connect(audioCtx.destination)
    osc.start()
    osc.stop(audioCtx.currentTime + 0.4)
  }, [soundEnabled])

  const fetchHabits = async () => {
    try {
      const { data, error } = await supabase
        .from('habits')
        .select('*, habit_logs(id, completed_at, current_value, note)')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false })

      if (error) throw error
      setHabits(data || [])
    } catch (err) {
      console.error('Error fetching habits:', err.message)
    } finally {
      setLoading(false)
    }
  }

  const todayHabits = habits.filter(isHabitScheduledForToday)
  const completedTodayCount = todayHabits.filter(h => {
    const today = new Date().toISOString().split('T')[0]
    const log = h.habit_logs?.find(l => l.completed_at === today)
    return log && log.current_value >= (h.target_number || 1)
  }).length
  
  const progress = todayHabits.length > 0 ? Math.round((completedTodayCount / todayHabits.length) * 100) : 0
  
  useEffect(() => {
    if (progress === 100 && todayHabits.length > 0) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#a855f7', '#06b6d4', '#10b981']
      })
      playSound('fanfare')
      
      // Auto-show reflection after a short delay
      const timer = setTimeout(() => setShowReflection(true), 1500)
      return () => clearTimeout(timer)
    }
  }, [progress, todayHabits.length, playSound])

  const allLogs = habits.flatMap(h => h.habit_logs || [])
  const currentStreak = calculateStreak(allLogs)

  if (loading) return <p>Loading habits...</p>

  if (habits.length === 0) {
    return (
      <div className="fade-in welcome-hero-container">
        <div className="glass-card welcome-hero-card">
          <div className="welcome-hero-visual">⚔️</div>
          <h2 className="gradient-text text-3xl font-bold mb-4">Welcome, Great Hero</h2>
          <p className="opacity-70 mb-8 max-w-md mx-auto">
            Your saga has not yet begun. To write your legend and ascend to the heavens, you must first commit to your first discipline.
          </p>
          <button 
            onClick={() => {
                const modalBtn = document.querySelector('.add-habit-nav-btn');
                if (modalBtn) modalBtn.click();
            }}
            className="btn-primary px-8 py-3 rounded-full font-bold shadow-lg transform hover:scale-105 transition-all"
          >
            Forge Your First Habit
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fade-in">
      <div className="dashboard-grid">
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <TrendingUp size={20} color="var(--accent-tertiary)" />
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Today's Goal</span>
          <span style={{ fontSize: '1.5rem', fontWeight: '700' }}>{progress}%</span>
        </div>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <Flame size={20} color="var(--warning)" />
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Current Streak</span>
          <span style={{ fontSize: '1.5rem', fontWeight: '700' }}>{currentStreak} Days</span>
        </div>
      </div>

      <div className="glass-card daily-spark-card">
        <div className="daily-spark-icon">
          <Star size={80} fill="white" />
        </div>
        <h4 style={{ fontSize: '0.9rem', color: 'var(--accent-tertiary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Award size={16} /> Daily Spark
        </h4>
        <p style={{ fontSize: '1rem', lineHeight: '1.4', fontWeight: '500' }}>
          {progress === 100 ? "Amazing! You've crushed all your goals today. Enjoy your rest! 🌟" : 
           progress > 50 ? "You're more than halfway there! Keep that momentum going. 🚀" :
           "Small steps lead to big changes. What's one habit you can finish right now? ✨"}
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h3 style={{ fontSize: '1.2rem' }}>Today's Habits</h3>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            onClick={() => setViewMode('list')} 
            className="btn" 
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', background: viewMode === 'list' ? 'var(--accent-primary)' : 'rgba(255,255,255,0.05)', color: 'white', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
          >
            List
          </button>
          <button 
            onClick={() => setViewMode('adventure')} 
            className="btn" 
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', background: viewMode === 'adventure' ? 'var(--accent-primary)' : 'rgba(255,255,255,0.05)', color: 'white', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
          >
            <MapIcon size={12} /> Adventure
          </button>
        </div>
      </div>
      
      {viewMode === 'adventure' ? (
        <AdventureMap 
          habits={todayHabits.map(h => ({
            ...h,
            logs: h.habit_logs?.filter(l => l.completed_at === new Date().toISOString().split('T')[0])
          }))} 
          profile={profile} 
          onCheck={(id) => {
            const h = habits.find(h => h.id === id)
            if (h) {
               // We would ideally trigger updateValue here
               // For now, let's just show a hint or implement a shared function
               console.log("RPG Node Clicked:", h.name)
            }
          }} 
        />
      ) : (
        <LayoutGroup>
          <motion.div layout className="habit-list">
            {todayHabits.map(habit => (
              <HabitCard key={habit.id} habit={habit} onUpdate={() => { fetchHabits(); loadProfile(); }} onSound={() => playSound('success')} profile={profile} />
            ))}
          </motion.div>
        </LayoutGroup>
      )}
      {showReflection && (
        <NightlyReflection 
          stats={{ xp: completedTodayCount * 50, streak: currentStreak }} 
          onClose={() => setShowReflection(false)} 
        />
      )}
    </div>
  )
}

const iconMap = {
  Activity: <Activity size={20} />,
  Heart: <Heart size={20} />,
  Book: <Book size={20} />,
  Coffee: <Coffee size={20} />,
  Dumbbell: <Dumbbell size={20} />,
  Code: <Code size={20} />
}

const HabitCard = ({ habit, onUpdate, onSound, isDisabled, profile }) => {
  const today = new Date().toISOString().split('T')[0]
  const log = habit.habit_logs?.find(l => l.completed_at === today)
  const currentValue = log?.current_value || 0
  const target = habit.target_number || 1
  const isCompleted = currentValue >= target
  const habitStreak = calculateIndividualStreak(habit.habit_logs || [])

  const [note, setNote] = useState(log?.note || '')
  const [isNoteOpen, setIsNoteOpen] = useState(false)
  const [isSavingNote, setIsSavingNote] = useState(false)

  const updateValue = async (increment) => {
    if (isDisabled) return
    const newValue = Math.max(0, currentValue + (increment ? 1 : -1))
    
    if (newValue === target && currentValue < target) {
      const unlockedSkills = profile?.unlocked_skills || []
      const hasAlchemist = unlockedSkills.includes('gem_boost')
      const hasWarrior = unlockedSkills.includes('boss_dmg')
      const hasFocus = unlockedSkills.includes('focus_deep')

      const isRitualActive = localStorage.getItem('active_ritual')
      const multiplier = isRitualActive ? (hasFocus ? 1.7 : 1.5) : 1
      
      const baseGems = 20
      const alchemistMultiplier = hasAlchemist ? 1.05 : 1
      const earnedGems = Math.floor(baseGems * multiplier * alchemistMultiplier)
      const earnedStones = 1

      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.8 },
        colors: [habit.color || 'var(--accent-primary)', '#ffffff']
      })
      onSound()
      
      if (isRitualActive) {
        const popup = document.createElement('div')
        popup.className = 'reward-popup'
        popup.innerText = `RITUAL BONUS! +${earnedGems} GEMS (${multiplier}x)`
        popup.style.left = '50%'
        popup.style.top = '40%'
        document.body.appendChild(popup)
        setTimeout(() => popup.remove(), 2000)
      }
      
      // Haptics
      if ('vibrate' in navigator) navigator.vibrate(50)
      
      // Boss DMG Trigger & DB update
      const dmgDealt = 50 + (hasWarrior ? 10 : 0)
      const dmgPopup = document.createElement('div')
      dmgPopup.className = 'dmg-popup'
      dmgPopup.innerText = `CRITICAL HIT! -${dmgDealt} BOSS HP`
      dmgPopup.style.left = `${Math.random() * 80 + 10}%`
      document.body.appendChild(dmgPopup)
      setTimeout(() => dmgPopup.remove(), 1000)

      // Update backend profile currencies
      if (profile?.id) {
         const { data: currProfile } = await supabase.from('profiles').select('gems, spirit_stones, total_xp').eq('id', profile.id).single()
         if (currProfile) {
            await supabase.from('profiles').update({
               gems: (currProfile.gems || 0) + earnedGems,
               spirit_stones: (currProfile.spirit_stones || 0) + earnedStones,
               total_xp: (currProfile.total_xp || 0) + 50
            }).eq('id', profile.id)
         }
         
         // Boss HP Update if in tribe
         const { data: tribeMember } = await supabase.from('tribe_members').select('tribe_id').eq('user_id', profile.id).maybeSingle()
         if (tribeMember) {
            const { data: tribe } = await supabase.from('tribes').select('boss_hp, fortress_wood, fortress_stone').eq('id', tribeMember.tribe_id).single()
            if (tribe) {
               // Also add fortress resources randomly
               const woodDrop = Math.floor(Math.random() * 3) + 1
               const stoneDrop = Math.floor(Math.random() * 2)
               await supabase.from('tribes').update({ 
                  boss_hp: Math.max(0, (tribe.boss_hp || 10000) - dmgDealt),
                  fortress_wood: (tribe.fortress_wood || 0) + woodDrop,
                  fortress_stone: (tribe.fortress_stone || 0) + stoneDrop
               }).eq('id', tribeMember.tribe_id)
            }
         }
      }
    }

    if (log) {
      await supabase
        .from('habit_logs')
        .update({ current_value: newValue })
        .match({ id: log.id })
    } else {
      await supabase
        .from('habit_logs')
        .insert({ habit_id: habit.id, user_id: habit.user_id, completed_at: today, current_value: newValue })
    }
    onUpdate()
  }

  const handleSaveNote = async () => {
    setIsSavingNote(true)
    try {
      if (log) {
        await supabase.from('habit_logs').update({ note: note }).match({ id: log.id })
      } else {
        await supabase.from('habit_logs').insert({ habit_id: habit.id, user_id: habit.user_id, completed_at: today, current_value: 0, note: note })
      }
      setIsNoteOpen(false)
      onUpdate()
    } catch (err) {
      console.error(err)
    } finally {
      setIsSavingNote(false)
    }
  }

  const handleDelete = async () => {
    if (window.confirm('Delete this habit?')) {
      await supabase.from('habits').delete().eq('id', habit.id)
      onUpdate()
    }
  }

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ scale: 1.01 }}
      className={`glass-card habit-card ${isCompleted ? 'completed' : ''}`}
      style={{ borderLeft: `4px solid ${habit.color || 'var(--accent-primary)'}` }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="habit-info">
          <div style={{ color: habit.color }}>
            {iconMap[habit.icon_name] || <Activity size={20} />}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h4 style={{ fontSize: '1.05rem', fontWeight: '600' }}>{habit.name}</h4>
              {habitStreak > 1 && (
                <span className="habit-streak-badge">
                  <Flame size={10} /> {habitStreak}
                </span>
              )}
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              {currentValue} / {target} {habit.unit}
            </p>
          </div>
        </div>
        <div className="habit-actions">
           <button onClick={() => setIsNoteOpen(!isNoteOpen)} style={{ background: 'none', border: 'none', color: note ? 'var(--accent-primary)' : 'var(--text-secondary)', cursor: 'pointer', opacity: note ? 1 : 0.4 }}>
            <MessageSquare size={18} />
          </button>
          <button onClick={handleDelete} style={{ background: 'none', border: 'none', color: 'rgba(239, 68, 68, 0.2)', cursor: 'pointer' }}>
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isNoteOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
            <div className="note-input-container">
              <input value={note} onChange={e => setNote(e.target.value)} placeholder="Add a quick note..." className="note-input" />
              <button onClick={handleSaveNote} disabled={isSavingNote} style={{ background: 'var(--accent-primary)', border: 'none', borderRadius: 'var(--radius-sm)', width: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', cursor: 'pointer' }}>
                <Save size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div className="progress-bar-container">
          <div 
            className="progress-bar-fill"
            style={{ 
              width: `${Math.min((currentValue / target) * 100, 100)}%`, 
              background: isCompleted ? 'var(--success)' : (habit.color || 'var(--accent-primary)')
            }} 
          />
        </div>
        <div className="habit-actions">
          <button onClick={() => updateValue(false)} style={{ width: '32px', height: '32px', border: '1px solid var(--surface-border)', background: 'transparent', color: 'white', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <Minus size={16} />
          </button>
          <button onClick={() => updateValue(true)} style={{ width: '32px', height: '32px', background: isCompleted ? 'var(--success)' : 'var(--accent-primary)', border: 'none', color: 'white', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            {isCompleted ? <Check size={16} /> : <Plus size={16} />}
          </button>
        </div>
      </div>
    </motion.div>
  )
}

export default Dashboard
