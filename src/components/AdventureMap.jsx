import React from 'react'
import { motion } from 'framer-motion'
import * as LucideIcons from 'lucide-react'
import './AdventureMap.css'

const AdventureMap = ({ habits = [], profile = {}, onCheck }) => {
  const completedCount = habits.filter(h => h.logs?.[0]?.status === 'completed').length
  const totalCount = habits.length
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0
  
  // Custom Avatar Props
  const avatarData = profile.avatar_data || { skin: '#6366f1', accessory: 'none' }

  const landmarks = (profile.inventory || []).filter(id => id.startsWith('landmark_'))
  const streak = profile.streak || 0
  const isSunny = streak >= 3
  const isRaining = streak === 0

  return (
    <div className={`adventure-container scroll-hide fade-in ${isSunny ? 'weather-sunny' : (isRaining ? 'weather-rain' : '')}`}>
       {isRaining && <div className="rain-overlay" />}
       {isSunny && <div className="sun-glow" />}
       
      <div className="biome-label">Quest Area: The Highlands of Productivity</div>
      
      {/* Visual Landmarks */}
      {landmarks.map((l, idx) => (
        <div 
          key={l} 
          className="map-landmark" 
          style={{ 
            position: 'absolute', 
            top: idx % 2 === 0 ? '20%' : '70%', 
            left: `${20 + idx * 30}%`,
            fontSize: '2.5rem',
            opacity: 0.4
          }}
        >
          {l === 'landmark_statue' ? '🗿' : '🗼'}
        </div>
      ))}
      
      <div className="path-line">
        <motion.div 
          className="path-fill" 
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="adventure-path">
        {habits.map((habit, i) => {
          const IconComponent = LucideIcons[habit.icon_name] || LucideIcons.Activity
          const isCompleted = habit.logs?.[0]?.status === 'completed'
          
          return (
            <motion.div 
              key={habit.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.1 }}
              className={`adventure-node ${isCompleted ? 'completed' : ''}`}
              onClick={() => onCheck(habit.id)}
            >
              <IconComponent size={24} className="adventure-node-icon" />
              <span className="adventure-node-label">{habit.name}</span>
               
               {/* Show Avatar on the current progress node if it's the next one to complete */}
              {((i === completedCount) || (isCompleted && i === completedCount - 1)) && (
                 <motion.div 
                    layoutId="avatar"
                    className="avatar-sprite"
                    style={{ top: -60 }}
                 >
                    <div className="avatar-body" style={{ background: avatarData.skin }}>
                      <div className="avatar-eyes">
                        <div className="eye" />
                        <div className="eye" />
                      </div>
                      {isCompleted && (
                        <motion.div 
                          initial={{ scale: 0 }} 
                          animate={{ scale: 1 }}
                          style={{ position: 'absolute', top: -15, right: -5 }}
                        >
                          🔥
                        </motion.div>
                      )}
                    </div>
                 </motion.div>
              )}
            </motion.div>
          )
        })}
      </div>

      <div style={{ position: 'absolute', bottom: '1rem', right: '1rem', fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
        Progress: {completedCount}/{totalCount} Quests
      </div>
    </div>
  )
}

export default AdventureMap
