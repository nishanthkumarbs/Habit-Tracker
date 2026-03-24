import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Layers, ChevronRight, Play, CheckCircle, Plus } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import './Rituals.css'

const Rituals = ({ user }) => {
  const [stacks, setStacks] = useState([])
  const [habits, setHabits] = useState([])
  const [isCreating, setIsCreating] = useState(false)
  const [newStackName, setNewStackName] = useState('')
  const [selectedHabits, setSelectedHabits] = useState([])

  useEffect(() => {
    fetchStacks()
    fetchHabits()
  }, [])

  const fetchStacks = async () => {
    const { data } = await supabase.from('habit_stacks').select('*').eq('user_id', user.id)
    if (data) setStacks(data)
  }

  const fetchHabits = async () => {
    const { data } = await supabase.from('habits').select('*').eq('user_id', user.id)
    if (data) setHabits(data)
  }

  const handleCreate = async () => {
    if (!newStackName || selectedHabits.length === 0) return
    const { error } = await supabase.from('habit_stacks').insert({
      user_id: user.id,
      name: newStackName,
      habit_ids: selectedHabits
    })
    if (!error) {
      setIsCreating(false)
      setNewStackName('')
      setSelectedHabits([])
      fetchStacks()
    }
  }

  const [activeRitual, setActiveRitual] = useState(null)
  const [currentStep, setCurrentStep] = useState(0)

  const handleBegin = (stack) => {
    setActiveRitual(stack)
    setCurrentStep(0)
    localStorage.setItem('active_ritual', stack.id)
    alert(`Ritual "${stack.name}" initiated! Complete steps in order for 1.5x Rewards.`)
  }

  return (
    <div className="fade-in rituals-container">
      <div className="rituals-header">
        <h3 className="gradient-text" style={{ fontSize: '1.5rem' }}>Ancient Rituals</h3>
        <button onClick={() => setIsCreating(true)} className="add-ritual-btn">
          <Plus size={20} /> New Ritual
        </button>
      </div>

      <AnimatePresence>
        {activeRitual && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card active-ritual-banner">
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <div>
                 <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', opacity: 0.7 }}>Active Ritual</p>
                 <h4 style={{ color: 'var(--accent-primary)' }}>{activeRitual.name}</h4>
               </div>
               <div className="step-progress">
                 Step {currentStep + 1} of {activeRitual.habit_ids.length}
               </div>
               <button onClick={() => setActiveRitual(null)} className="btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Abandon</button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCreating && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="glass-card create-stack-card">
            <h4>Forge a New Ritual</h4>
            <input 
              placeholder="Ritual Name (e.g. Morning Flow)" 
              value={newStackName} 
              onChange={e => setNewStackName(e.target.value)} 
              className="stack-name-input"
            />
            <p style={{ fontSize: '0.85rem', margin: '1rem 0 0.5rem', opacity: 0.7 }}>Select Habits in Order:</p>
            <div className="habit-selection-grid">
              {habits.map(h => (
                <button 
                  key={h.id} 
                  onClick={() => {
                    if (selectedHabits.includes(h.id)) setSelectedHabits(prev => prev.filter(id => id !== h.id))
                    else setSelectedHabits([...selectedHabits, h.id])
                  }}
                  className={`selection-chip ${selectedHabits.includes(h.id) ? 'active' : ''}`}
                >
                  {h.name}
                </button>
              ))}
            </div>
            <div className="modal-actions">
              <button onClick={() => setIsCreating(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleCreate} className="btn-primary">Forge Ritual</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="stacks-grid">
        {stacks.map(stack => (
          <div key={stack.id} className="glass-card stack-card">
            <div className="stack-card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                <Layers size={22} color="var(--accent-primary)" />
                <span style={{ fontWeight: 700 }}>{stack.name}</span>
              </div>
              <div className="stack-multiplier">1.5x GEMS</div>
            </div>
            <div className="stack-steps">
               {stack.habit_ids.map((hId, idx) => {
                 const habit = habits.find(h => h.id === hId)
                 return (
                   <div key={hId} className="stack-step">
                      <div className="step-num">{idx + 1}</div>
                      <span className="step-name">{habit?.name || 'Habit Unlocked'}</span>
                   </div>
                 )
               })}
            </div>
            <button onClick={() => handleBegin(stack)} className="start-stack-btn">
              <Play size={18} fill="currentColor" /> Begin Ritual
            </button>
          </div>
        ))}
        {stacks.length === 0 && !isCreating && (
          <div className="glass-card empty-state">
             <Layers size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
             <p>No rituals forged yet. Stacking habits creates powerful discipline multipliers.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Rituals
