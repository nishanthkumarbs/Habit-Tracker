import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Sparkles, ArrowUpCircle, ShieldCheck, Zap } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import './Ascension.css'

const Ascension = ({ user }) => {
  const [profile, setProfile] = useState(null)
  const [level, setLevel] = useState(0)

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    if (data) {
      setProfile(data)
      // Level is calculated from total_xp (XP/1000)
      setLevel(Math.floor(data.total_xp / 1000))
    }
  }

  const isEligible = level >= 20

  const handleAscend = async () => {
    if (!isEligible) return
    
    const { error } = await supabase.from('profiles').update({
        total_xp: 0,
        prestige_level: (profile.prestige_level || 0) + 1,
        mythic_embers: (profile.mythic_embers || 0) + 1
    }).eq('id', user.id)

    if (!error) {
      confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.5 },
        colors: ['#ffffff', '#fcd34d', '#fbbf24']
      })
      alert("YOU HAVE ASCENDED! Your level has reset, but your legacy is immortal.")
      window.location.href = '/'
    }
  }

  return (
    <div className="fade-in ascension-container">
      <div className="glass-card ascension-altar">
        <Sparkles size={60} className="altar-glow" />
        <h2 className="gradient-text">The Altar of Ascension</h2>
        <p className="ascension-lore">
          Only those who have mastered their mortal discipline can transcend. Reach Level 20 to sacrifice your current XP for a **Mythic Ember**.
        </p>

        <div className="prestige-badge">
            LEGACY RANK: {profile?.prestige_level || 0}
        </div>

        <div className="eligibility-card">
           <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Current Mastery</div>
           <div style={{ fontSize: '2rem', fontWeight: '800' }}>LEVEL {level} / 20</div>
           <div className="xp-progress-bar" style={{ marginTop: '0.5rem' }}>
              <div className="xp-progress-fill" style={{ width: `${Math.min((level/20)*100, 100)}%` }} />
           </div>
        </div>

        <button 
          onClick={handleAscend}
          disabled={!isEligible}
          className={`ascend-btn ${isEligible ? 'active' : ''}`}
        >
          {isEligible ? <ArrowUpCircle size={24} /> : <ShieldCheck size={24} />}
          {isEligible ? 'BEGIN ASCENSION' : 'MASTERY INCOMPLETE'}
        </button>
      </div>

      <div className="embers-display">
         <Zap size={20} fill="#fcd34d" color="#fcd34d" />
         <span>You possess **{profile?.mythic_embers || 0} Mythic Embers**</span>
      </div>
    </div>
  )
}

export default Ascension
