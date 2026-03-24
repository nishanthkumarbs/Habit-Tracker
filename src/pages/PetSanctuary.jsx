import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Heart, Star, Zap, ChevronUp, ChevronDown, Award } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import './PetSanctuary.css'

const PetSanctuary = ({ user }) => {
  const [profile, setProfile] = useState(null)
  const [pet, setPet] = useState({ name: 'Dragonling', level: 1, xp: 0, icon: '🐲' })

  useEffect(() => {
    fetchPet()
  }, [])

  const fetchPet = async () => {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    if (data && data.pet_stats) {
      setProfile(data)
      setPet({
        ...pet,
        ...data.pet_stats
      })
    }
  }

  const nextLevelXp = pet.level * 200
  const progress = (pet.xp / nextLevelXp) * 100

  const handleFeed = async () => {
    const newXp = pet.xp + 50
    let newLevel = pet.level
    let newIcon = pet.icon

    if (newXp >= nextLevelXp) {
        newLevel += 1
        if (newLevel >= 5) newIcon = '🐉' // Evolve!
    }

    const newStats = { ...pet, xp: newXp % nextLevelXp, level: newLevel, icon: newIcon }
    const { error } = await supabase.from('profiles').update({ pet_stats: newStats }).eq('id', user.id)
    if (!error) {
        setPet(newStats)
    }
  }

  return (
    <div className="fade-in pet-sanctuary">
      <div className="glass-card pet-display-card">
        <motion.div 
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="pet-main-avatar"
        >
          {pet.icon}
        </motion.div>
        <h3>{pet.name}</h3>
        <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>Level {pet.level} Companion</p>
        
        <div className="pet-xp-bar">
          <motion.div className="pet-xp-fill" animate={{ width: `${progress}%` }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginTop: '0.4rem' }}>
          <span>{pet.xp} XP</span>
          <span>Next Focus: {nextLevelXp} XP</span>
        </div>
      </div>

      <div className="pet-actions-grid">
        <button onClick={handleFeed} className="glass-card pet-action-btn">
          <Heart size={20} color="#f43f5e" />
          <span>Feed Spirit Stone</span>
        </button>
        <button className="glass-card pet-action-btn">
          <Zap size={20} color="#f59e0b" />
          <span>Train Speed</span>
        </button>
        <button className="glass-card pet-action-btn">
          <Star size={20} color="#06b6d4" />
          <span>Bestow Aura</span>
        </button>
      </div>

      <div className="glass-card pet-lore">
        <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Award size={18} /> Pet Bloodline
        </h4>
        <p style={{ fontSize: '0.85rem', lineHeight: '1.5', marginTop: '0.8rem' }}>
          Your companion thrives on your discipline. As you complete habits, you earn Spirit Stones to feed your pet. At Level 5, your pet will evolve into its Ancient Form.
        </p>
      </div>
    </div>
  )
}

export default PetSanctuary
