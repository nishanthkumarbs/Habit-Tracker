import React from 'react'
import { Trophy, Flame, Star, Zap, Shield, Heart, Award, Lock } from 'lucide-react'
import { motion } from 'framer-motion'
import './AchievementGallery.css'

const ACHIEVEMENTS = [
  { id: 'early_bird', title: 'Early Bird', description: 'Complete a habit before 8 AM', icon: <Zap size={24} />, color: '#f59e0b' },
  { id: 'streak_7', title: 'Week Warrior', description: 'Maintain a 7-day streak', icon: <Flame size={24} />, color: '#ef4444' },
  { id: 'master_10', title: 'Habit Master', description: 'Reach Level 10', icon: <Trophy size={24} />, color: '#8b5cf6' },
  { id: 'consistency_30', title: 'Iron Will', description: '30-day consistency streak', icon: <Shield size={24} />, color: '#10b981' },
  { id: 'social_star', title: 'Social Star', description: 'Follow 5 other champions', icon: <Star size={24} />, color: '#06b6d4' },
  { id: 'note_writer', title: 'Reflective', description: 'Write 10 habit notes', icon: <Heart size={24} />, color: '#f43f5e' }
]

const AchievementGallery = ({ unlockedIds = [] }) => {
  return (
    <div className="achievement-grid">
      {ACHIEVEMENTS.map((a, index) => {
        const isUnlocked = unlockedIds.includes(a.id)
        return (
          <motion.div 
            key={a.id}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: index * 0.05 }}
            className={`glass-card achievement-card ${isUnlocked ? 'unlocked' : 'locked'}`}
          >
            <div className="achievement-icon-wrapper" style={{ color: isUnlocked ? a.color : 'inherit' }}>
              {isUnlocked ? a.icon : <Lock size={20} />}
            </div>
            <div className="achievement-title">{a.title}</div>
            <div className="achievement-description">{a.description}</div>
          </motion.div>
        )
      })}
    </div>
  )
}

export default AchievementGallery
