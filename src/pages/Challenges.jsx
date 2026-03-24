import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Trophy, Target, Users, Flame, Zap, Award, CheckCircle, ChevronRight, Sparkles } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import './Challenges.css'

const Challenges = ({ user }) => {
  const [challenges, setChallenges] = useState([])
  const [participations, setParticipations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchChallenges()
  }, [])

  const fetchChallenges = async () => {
    try {
      const { data: challengeData } = await supabase.from('challenges').select('*')
      const { data: partData } = await supabase.from('challenge_participants').select('*').eq('user_id', user.id)
      
      if (challengeData) setChallenges(challengeData)
      if (partData) setParticipations(partData)

      // Mock challenges if none exist
      if (!challengeData || challengeData.length === 0) {
        setChallenges([
          { id: '1', name: '7-Day Fasting', description: 'Log "Fasting" habits for 7 consecutive days.', icon_name: 'Zap', color: '#f59e0b', goal_number: 7, unit: 'Days', xp_reward: 800 },
          { id: '2', name: 'Morning Bird', description: 'Complete your first habit before 8 AM for 5 days.', icon_name: 'Sparkles', color: '#06b6d4', goal_number: 5, unit: 'Early Starts', xp_reward: 500 },
          { id: '3', name: 'Zen Master', description: 'Total of 500 minutes of meditation this month.', icon_name: 'Heart', color: '#a855f7', goal_number: 500, unit: 'Minutes', xp_reward: 1200 }
        ])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const joinChallenge = async (challengeId) => {
    try {
      const { error } = await supabase.from('challenge_participants').insert({
        challenge_id: challengeId,
        user_id: user.id,
        current_progress: 0
      })
      
      if (error && error.code === '23505') {
        // Already joined, just refresh
        console.log('Already joined this challenge.')
      } else if (error) {
        throw error
      }
      
      fetchChallenges()
    } catch (err) {
      console.error('Error joining challenge:', err.message)
      // Fallback for mock/local testing
      if (!participations.some(p => p.challenge_id === challengeId)) {
        setParticipations(prev => [...prev, { challenge_id: challengeId, current_progress: 0, completed: false }])
      }
    }
  }

  if (loading) return <p>Questing...</p>

  return (
    <div className="fade-in">
      <div className="glass-card" style={{ marginBottom: '2rem', background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(244, 63, 94, 0.1) 100%)', border: '1px solid var(--warning)' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--warning)', marginBottom: '0.5rem' }}>
          <Trophy size={20} /> Community Vault
        </h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>Join global challenges to earn massive XP and unlock mythic status.</p>
      </div>

      <div className="challenges-container">
        {challenges.map((c, index) => {
          const participation = participations.find(p => p.challenge_id === c.id)
          const isJoined = !!participation
          const progress = participation ? (participation.current_progress / c.goal_number) * 100 : 0

          return (
            <motion.div 
              key={c.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass-card challenge-card"
              style={{ borderLeft: `4px solid ${c.color}` }}
            >
               <div className="challenge-badge-icon">
                <Trophy size={80} color="white" fill="white" />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                   <h4 style={{ fontSize: '1.2rem', marginBottom: '0.3rem' }}>{c.name}</h4>
                   <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '80%' }}>{c.description}</p>
                </div>
                <div className="reward-tag">
                   <Zap size={14} /> +{c.xp_reward} XP
                </div>
              </div>

              {isJoined ? (
                <div className="challenge-progress-container">
                   <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                     <span>{participation.completed ? 'Challenge Conquered!' : 'Active Pursuit'}</span>
                     <span style={{ fontWeight: '700' }}>{Math.round(progress)}%</span>
                   </div>
                   <div className="challenge-progress-bar">
                      <div className="challenge-progress-fill" style={{ width: `${progress}%`, background: c.color }} />
                   </div>
                </div>
              ) : (
                <div style={{ marginTop: '1rem' }}>
                  <button onClick={() => joinChallenge(c.id)} className="join-btn" style={{ background: c.color }}>
                    Accept Quest
                  </button>
                </div>
              )}

              {isJoined && participation.completed && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--success)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                   <CheckCircle size={16} /> Badge Secured
                </div>
              )}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

export default Challenges
