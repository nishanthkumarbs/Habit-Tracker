import React, { useState } from 'react'
import { supabase } from '../lib/supabase'
import { X, Activity, Heart, Book, Coffee, Dumbbell, Code, Bell, Target, Sparkles, ChevronRight } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import './AddHabitModal.css'

const HABIT_TEMPLATES = [
  { name: 'Morning Yoga', category: 'Health', icon_name: 'Activity', color: '#10b981', target_number: 1, unit: 'Session' },
  { name: 'Read 20 Pages', category: 'Growth', icon_name: 'Book', color: '#6366f1', target_number: 20, unit: 'Pages' },
  { name: 'Deep Work', category: 'Work', icon_name: 'Code', color: '#f59e0b', target_number: 2, unit: 'Hours' },
  { name: 'Meditation', category: 'Mind', icon_name: 'Heart', color: '#a855f7', target_number: 10, unit: 'Minutes' }
]

const AddHabitModal = ({ isOpen, onClose, user, onHabitAdded }) => {
  const [step, setStep] = useState(1) // 1: Templates, 2: Custom
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Lifestyle')
  const [color, setColor] = useState('#6366f1')
  const [iconName, setIconName] = useState('Activity')
  const [scheduledDays, setScheduledDays] = useState([0, 1, 2, 3, 4, 5, 6])
  const [reminderTime, setReminderTime] = useState('08:00')
  const [remindersEnabled, setRemindersEnabled] = useState(false)
  const [trackMode, setTrackMode] = useState('binary') // binary or numerical
  const [targetNumber, setTargetNumber] = useState(1)
  const [unit, setUnit] = useState('Times')

  const applyTemplate = (template) => {
    setName(template.name)
    setCategory(template.category)
    setIconName(template.icon_name)
    setColor(template.color)
    setTargetNumber(template.target_number)
    setUnit(template.unit)
    setTrackMode('numerical')
    setStep(2)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const { data, error } = await supabase
      .from('habits')
      .insert([
        { 
          user_id: user.id, 
          name, 
          category, 
          color, 
          icon_name: iconName,
          scheduled_days: scheduledDays,
          reminder_time: remindersEnabled ? reminderTime : null,
          track_mode: trackMode,
          target_number: parseInt(targetNumber),
          unit: unit
        }
      ])

    if (!error) {
      onHabitAdded()
      onClose()
      resetForm()
    }
  }

  const resetForm = () => {
    setName('')
    setCategory('Lifestyle')
    setColor('#6366f1')
    setIconName('Activity')
    setScheduledDays([0, 1, 2, 3, 4, 5, 6])
    setTrackMode('binary')
    setStep(1)
  }

  const toggleDay = (day) => {
    setScheduledDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    )
  }

  const icons = [
    { name: 'Activity', icon: <Activity /> },
    { name: 'Heart', icon: <Heart /> },
    { name: 'Book', icon: <Book /> },
    { name: 'Coffee', icon: <Coffee /> },
    { name: 'Dumbbell', icon: <Dumbbell /> },
    { name: 'Code', icon: <Code /> }
  ]

  if (!isOpen) return null

  return (
    <div className="modal-overlay">
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        className="modal-content"
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '700' }}>
            {step === 1 ? 'New Journey' : 'Customize Habit'}
          </h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
            <X size={24} />
          </button>
        </div>

        {step === 1 ? (
          <div className="fade-in">
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>Choose a proven routine or start fresh.</p>
            <div className="template-grid">
              {HABIT_TEMPLATES.map(t => (
                <button key={t.name} onClick={() => applyTemplate(t)} className="template-btn">
                  <div style={{ color: t.color, marginBottom: '0.5rem' }}>{t.name.split(' ')[0]}</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: '600' }}>{t.name}</div>
                </button>
              ))}
              <button 
                onClick={() => setStep(2)}
                className="template-btn"
                style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px dashed var(--accent-primary)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Sparkles size={18} color="var(--accent-primary)" />
                  <span>Create Custom Habit</span>
                </div>
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            <div className="form-group">
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Habit Name</label>
              <input 
                required 
                className="input-field" 
                placeholder="e.g., Morning Run" 
                value={name} 
                onChange={e => setName(e.target.value)} 
              />
            </div>

            <div className="form-group">
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Track Mode</label>
              <div className="track-mode-switch">
                <button type="button" onClick={() => setTrackMode('binary')} className={`track-mode-btn ${trackMode === 'binary' ? 'active' : ''}`}>Yes/No</button>
                <button type="button" onClick={() => setTrackMode('numerical')} className={`track-mode-btn ${trackMode === 'numerical' ? 'active' : ''}`}>Numeric</button>
              </div>
            </div>

            {trackMode === 'numerical' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Daily Goal</label>
                  <input type="number" className="input-field" value={targetNumber} onChange={e => setTargetNumber(e.target.value)} />
                </div>
                <div className="form-group">
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Unit</label>
                  <input className="input-field" value={unit} onChange={e => setUnit(e.target.value)} />
                </div>
              </div>
            )}

            <div className="form-group">
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Icon & Style</label>
              <div className="icon-selector">
                {icons.map(i => (
                  <button 
                    key={i.name} 
                    type="button" 
                    onClick={() => setIconName(i.name)}
                    className="icon-btn"
                    style={{ background: iconName === i.name ? color : 'rgba(255,255,255,0.05)' }}
                  >
                    {i.icon}
                  </button>
                ))}
              </div>
               <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                {['#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#06b6d4', '#a855f7'].map(c => (
                  <button key={c} type="button" onClick={() => setColor(c)} className="color-dot-btn" style={{ background: c, border: color === c ? '2px solid white' : 'none' }} />
                ))}
              </div>
            </div>

            <div className="form-group">
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Repeat on</label>
              <div className="frequency-selector">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                  <button 
                    key={i} 
                    type="button" 
                    onClick={() => toggleDay(i)}
                    className="day-btn"
                    style={{ background: scheduledDays.includes(i) ? color : 'rgba(255,255,255,0.05)' }}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface-color)', padding: '0.8rem', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                <Bell size={18} color={remindersEnabled ? color : 'var(--text-secondary)'} />
                <span style={{ fontSize: '0.9rem' }}>Daily Reminder</span>
              </div>
              <input type="checkbox" checked={remindersEnabled} onChange={e => setRemindersEnabled(e.target.checked)} />
            </div>

            {remindersEnabled && (
               <div className="form-group fade-in">
                <input type="time" className="input-field" value={reminderTime} onChange={e => setReminderTime(e.target.value)} />
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ background: color, width: '100%', marginTop: '1rem' }}>
              Create Habit
            </button>
            <button type="button" onClick={() => setStep(1)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '0.8rem', cursor: 'pointer' }}>
               ← Back to templates
            </button>
          </form>
        )}
      </motion.div>
    </div>
  )
}

export default AddHabitModal
