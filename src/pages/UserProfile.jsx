import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer 
} from 'recharts'
import { ChevronLeft, Award, Flame, Star, Target, TrendingUp } from 'lucide-react'
import { motion } from 'framer-motion'
import { getLevel } from '../lib/utils'
import './UserProfile.css'

const UserProfile = ({ user: currentUser }) => {
  const { userId } = useParams()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUserData()
  }, [userId])

  const fetchUserData = async () => {
    try {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
      
      const { data: logs } = await supabase
        .from('habit_logs')
        .select('*, habits(category)')
        .eq('user_id', userId)

      setProfile(profileData)
      
      const categories = ['Health', 'Growth', 'Mind', 'Work', 'Social', 'Other']
      const radarData = categories.map(cat => ({
        subject: cat,
        A: logs?.filter(l => l.habits?.category === cat).length || 0,
        fullMark: Math.max(logs?.length || 10, 10)
      }))
      setStats(radarData)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <p>Researching legend...</p>
  if (!profile) return <p>User not found.</p>

  const level = getLevel(profile.total_xp || 0)

  return (
    <div className="fade-in">
      <button 
        onClick={() => navigate(-1)} 
        style={{ background: 'none', border: 'none', color: 'white', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.5rem', cursor: 'pointer', padding: 0 }}
      >
        <ChevronLeft size={20} /> Back
      </button>

      <div className="user-profile-header">
        <div className="user-profile-avatar" style={{ border: `4px solid ${profile.accent_color || 'var(--accent-primary)'}` }}>
          {profile.name?.[0] || 'U'}
        </div>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>{profile.name || "Mystery Champion"}</h2>
        <div className="user-stats-badges">
           <span className="user-stat-badge level">
            Level {level}
           </span>
           <span className="user-stat-badge xp">
            {profile.total_xp || 0} XP
           </span>
        </div>
      </div>

      <div className="glass-card" style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h4 style={{ fontSize: '1rem', color: 'var(--accent-tertiary)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
           <Target size={18} /> Holistic Mastery
        </h4>
        <div style={{ width: '100%', height: '250px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={stats}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} />
              <Radar
                name={profile.name}
                dataKey="A"
                stroke={profile.accent_color || 'var(--accent-primary)'}
                fill={profile.accent_color || 'var(--accent-primary)'}
                fillOpacity={0.4}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '1rem' }}>
          This radar shows how this user balances their lifestyle across categories.
        </p>
      </div>

      <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Trophy Room</h3>
      <div className="trophy-grid">
         <div className="glass-card trophy-card">
            <Flame size={20} color="var(--warning)" />
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Best Streak</span>
            <span style={{ fontSize: '1.2rem', fontWeight: '700' }}>{Math.floor(profile.total_xp / 100)} Days</span>
         </div>
         <div className="glass-card trophy-card">
            <Award size={20} color="var(--accent-tertiary)" />
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Awards</span>
            <span style={{ fontSize: '1.2rem', fontWeight: '700' }}>{level * 2}</span>
         </div>
      </div>
    </div>
  )
}

export default UserProfile
