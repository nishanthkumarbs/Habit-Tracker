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

  const handleTrain = async (type) => {
    let costType = 'spirit_stones'
    let costAmount = 0
    let xpGain = 0

    if (type === 'feed') {
       costAmount = 1; xpGain = 50; costType = 'spirit_stones'
    } else if (type === 'speed') {
       costAmount = 50; xpGain = 100; costType = 'gems'
    } else if (type === 'aura') {
       costAmount = 200; xpGain = 400; costType = 'gems'
    }

    if ((profile[costType] || 0) < costAmount) {
       return alert(`Not enough ${costType.replace('_', ' ')}! You need ${costAmount}.`)
    }

    const newCurrency = (profile[costType] || 0) - costAmount
    
    let newXp = pet.xp + xpGain
    let newLevel = pet.level
    let newIcon = pet.icon

    if (newXp >= nextLevelXp) {
        newLevel += Math.floor(newXp / nextLevelXp)
        newXp = newXp % nextLevelXp
        if (newLevel >= 5) newIcon = '🐉' // Evolve!
    }

    const newStats = { ...pet, xp: newXp, level: newLevel, icon: newIcon }
    
    const { error } = await supabase.from('profiles').update({ 
       pet_stats: newStats,
       [costType]: newCurrency
    }).eq('id', user.id)
    
    if (!error) {
        setPet(newStats)
        setProfile({ ...profile, [costType]: newCurrency })
        if ('vibrate' in navigator) navigator.vibrate(50)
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

      <div className="pet-resources" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '1rem', fontSize: '0.9rem' }}>
         <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', background: 'rgba(0,0,0,0.2)', padding: '0.4rem 0.8rem', borderRadius: '1rem' }}>
             <Heart size={14} color="#f43f5e" /> {profile?.spirit_stones || 0} Stones
         </span>
         <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', background: 'rgba(0,0,0,0.2)', padding: '0.4rem 0.8rem', borderRadius: '1rem' }}>
             <Star size={14} color="#06b6d4" /> {profile?.gems || 0} Gems
         </span>
      </div>

      <div className="pet-actions-grid">
        <button onClick={() => handleTrain('feed')} className="glass-card pet-action-btn">
          <Heart size={20} color="#f43f5e" />
          <span>Feed (1 Stone)</span>
        </button>
        <button onClick={() => handleTrain('speed')} className="glass-card pet-action-btn">
          <Zap size={20} color="#f59e0b" />
          <span>Speed (50 Gems)</span>
        </button>
        <button onClick={() => handleTrain('aura')} className="glass-card pet-action-btn">
          <Star size={20} color="#06b6d4" />
          <span>Aura (200 Gems)</span>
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
