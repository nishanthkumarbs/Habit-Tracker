import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Zap, Shield, TrendingUp, Sword, Lock, Check } from 'lucide-react'
import { motion } from 'framer-motion'
import './SkillTree.css'

const SkillTree = ({ user }) => {
  const [skills, setSkills] = useState([
    { id: 'gem_boost', name: 'Alchemist touch', description: 'Earn 5% more Gems from habits.', cost: 500, icon: <TrendingUp size={24} />, unlocked: false },
    { id: 'boss_dmg', name: 'Warrior Might', description: 'Deal +10 DMG to Bosses.', cost: 1000, icon: <Sword size={24} />, unlocked: false },
    { id: 'shield_regen', name: 'Paladin Wall', description: '5% chance to ignore a streak break.', cost: 1500, icon: <Shield size={24} />, unlocked: false },
    { id: 'focus_deep', name: 'Focus Mastery', description: 'Ritual multiplier increases to 1.7x.', cost: 3000, icon: <Zap size={24} />, unlocked: false }
  ])

  const [points, setPoints] = useState(0)
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    if (data) {
        setProfile(data)
        const totalEarnedPts = Math.floor((data.total_xp || 0) / 10)
        setPoints(Math.max(0, totalEarnedPts - (data.insight_points_spent || 0)))
        const unlockedIds = data.unlocked_skills || []
        setSkills(prev => prev.map(s => ({ ...s, unlocked: unlockedIds.includes(s.id) })))
    }
  }

  const unlockSkill = async (id, cost) => {
    if (!profile) return
    const newUnlocked = [...(profile.unlocked_skills || []), id]
    const newSpent = (profile.insight_points_spent || 0) + cost
    
    const { error } = await supabase.from('profiles').update({ 
       unlocked_skills: newUnlocked,
       insight_points_spent: newSpent
    }).eq('id', user.id)
    
    if (!error) {
       setProfile(prev => ({ ...prev, unlocked_skills: newUnlocked, insight_points_spent: newSpent }))
       setPoints(prev => prev - cost)
       setSkills(prev => prev.map(s => s.id === id ? { ...s, unlocked: true } : s))
       if ('vibrate' in navigator) navigator.vibrate(50)
       alert(`Skill "${id.replace('_', ' ')}" unlocked! Its power is now yours.`)
    }
  }

  return (
    <div className="fade-in skill-tree-container">
      <div className="skill-tree-header">
        <h3 className="gradient-text">Imperial Skill Tree</h3>
        <div className="point-badge">
          <Zap size={14} fill="currentColor" /> {points} Insight Points
        </div>
      </div>

      <div className="skill-grid">
        {skills.map(skill => (
          <motion.div 
            key={skill.id}
            whileHover={{ scale: 1.02 }}
            className={`glass-card skill-card ${skill.unlocked ? 'unlocked' : ''}`}
            onClick={() => !skill.unlocked && points >= skill.cost && unlockSkill(skill.id, skill.cost)}
          >
            <div className="skill-icon-box">
              {skill.unlocked ? <Check size={24} color="#10b981" /> : skill.icon}
            </div>
            <div className="skill-info">
              <h4>{skill.name}</h4>
              <p>{skill.description}</p>
              {!skill.unlocked && (
                <div className="skill-cost">Cost: {skill.cost} pts</div>
              )}
            </div>
            {!skill.unlocked && points < skill.cost && (
              <div className="skill-lock"><Lock size={12} /></div>
            )}
          </motion.div>
        ))}
      </div>

      <div className="glass-card skill-lore">
        <p style={{ fontSize: '0.8rem', fontStyle: 'italic', opacity: 0.7 }}>
          "Insight is the seed of mastery. As you grow in discipline, your mind unlocks ancient paths to efficiency and power."
        </p>
      </div>
    </div>
  )
}

export default SkillTree
