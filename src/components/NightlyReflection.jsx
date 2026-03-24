import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, Trophy, Gem, Flame, X } from 'lucide-react'
import confetti from 'canvas-confetti'
import './NightlyReflection.css'

const NightlyReflection = ({ stats, onClose }) => {
  const [win, setWin] = useState('')
  
  const handleSeal = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.8 }
    })
    onClose()
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="reflection-overlay"
    >
      <motion.div 
        initial={{ y: 50, scale: 0.9 }}
        animate={{ y: 0, scale: 1 }}
        className="reflection-modal"
      >
        <div className="flourish-top" />
        <span className="reflection-scroll">🌙</span>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '800' }}>Day Sealed</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>The Scribes have recorded your victories.</p>

        <div className="stat-pill-row">
           <div className="stat-pill">
              <span className="stat-pill-label">XP Gained</span>
              <div style={{ fontWeight: '700', color: 'var(--warning)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                 <Star size={14} /> {stats.xp}
              </div>
           </div>
           <div className="stat-pill">
              <span className="stat-pill-label">Boss DMG</span>
              <div style={{ fontWeight: '700', color: '#ef4444' }}>- {stats.xp * 2} HP</div>
           </div>
           <div className="stat-pill">
              <span className="stat-pill-label">Gems Found</span>
              <div style={{ fontWeight: '700', color: '#06b6d4', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                 <Gem size={14} /> {Math.floor(stats.xp / 10)}
              </div>
           </div>
           <div className="stat-pill">
              <span className="stat-pill-label">Streak</span>
              <div style={{ fontWeight: '700', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                 <Flame size={14} /> {stats.streak}
              </div>
           </div>
        </div>

        <p style={{ fontSize: '0.8rem', textAlign: 'left', fontWeight: '600', marginBottom: '0.5rem' }}>One Daily Win:</p>
        <textarea 
          value={win}
          onChange={e => setWin(e.target.value)}
          placeholder="What was your greatest breakthrough today?" 
          className="win-input"
          rows={2}
        />

        <button onClick={handleSeal} className="btn btn-primary" style={{ width: '100%', marginTop: '2rem', padding: '1rem' }}>
           REST & SAVE PROGRESS
        </button>
      </motion.div>
    </motion.div>
  )
}

export default NightlyReflection
