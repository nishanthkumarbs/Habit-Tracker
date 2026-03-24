import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Trophy, User as UserIcon, Star, Target, Users, Search, PlusCircle, CheckCircle, ChevronRight, Zap, Activity } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { getLevel } from '../lib/utils'
import { formatDistanceToNow } from 'date-fns'
import './Leaderboard.css'
import './Pulse.css'

const Leaderboard = ({ user }) => {
  const [users, setUsers] = useState([])
  const [following, setFollowing] = useState([])
  const [pulse, setPulse] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('global')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchLeaderboard()
    fetchFollowing()
  }, [])

  useEffect(() => {
    if (activeTab === 'pulse') fetchPulse()
  }, [activeTab, following])

  const fetchLeaderboard = async () => {
    const { data } = await supabase.from('profiles').select('*').order('total_xp', { ascending: false })
    if (data) setUsers(data)
    setLoading(false)
  }

  const fetchFollowing = async () => {
    const { data } = await supabase.from('follows').select('following_id').eq('follower_id', user.id)
    if (data) setFollowing(data.map(f => f.following_id))
  }

  const fetchPulse = async () => {
    if (following.length === 0) {
       setPulse([])
       return
    }
    const { data } = await supabase
      .from('habit_logs')
      .select('*, habits(name, icon_name, category), profiles!habit_logs_user_id_fkey(name)')
      .in('user_id', following)
      .order('created_at', { ascending: false })
      .limit(15)
    
    if (data) setPulse(data)
    else {
      // Mock pulse for demo
      setPulse([
        { id: '1', profiles: { name: 'Alex' }, habits: { name: 'Morning Yoga' }, created_at: new Date().toISOString() },
        { id: '2', profiles: { name: 'Kim' }, habits: { name: 'Deep Work' }, created_at: subDays(new Date(), 0.1).toISOString() }
      ])
    }
  }

  const handleFollow = async (e, targetId) => {
    e.preventDefault()
    e.stopPropagation()
    if (following.includes(targetId)) {
      await supabase.from('follows').delete().match({ follower_id: user.id, following_id: targetId })
      setFollowing(prev => prev.filter(id => id !== targetId))
    } else {
      await supabase.from('follows').insert({ follower_id: user.id, following_id: targetId })
      setFollowing(prev => [...prev, targetId])
    }
  }

  const filteredUsers = activeTab === 'global' 
    ? users.filter(u => u.name?.toLowerCase().includes(searchQuery.toLowerCase()))
    : users.filter(u => following.includes(u.id))

  if (loading) return <p>Researching standings...</p>

  return (
    <div className="fade-in">
      <div className="leaderboard-tabs">
        <button onClick={() => setActiveTab('global')} className={`tab-btn ${activeTab === 'global' ? 'active' : ''}`}>Global</button>
        <button onClick={() => setActiveTab('pulse')} className={`tab-btn ${activeTab === 'pulse' ? 'active' : ''}`}>Pulse</button>
        <button onClick={() => setActiveTab('following')} className={`tab-btn ${activeTab === 'following' ? 'active' : ''}`}>Following</button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'pulse' ? (
          <motion.div key="pulse" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pulse-feed">
             {pulse.length === 0 ? (
               <div className="glass-card" style={{ textAlign: 'center', padding: '2rem' }}>
                  <Zap size={40} color="var(--accent-tertiary)" style={{ marginBottom: '1rem' }} />
                  <p>Follow champions to see their live activity here!</p>
               </div>
             ) : (
               pulse.map((item, i) => (
                 <motion.div key={item.id} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.05 }} className="glass-card pulse-item">
                    <div className="pulse-avatar">{item.profiles?.name?.[0] || 'U'}</div>
                    <div className="pulse-content">
                       <div className="pulse-header">
                          <span className="pulse-user">{item.profiles?.name}</span>
                          <span className="pulse-time">{formatDistanceToNow(new Date(item.created_at))} ago</span>
                       </div>
                       <div className="pulse-action">
                          Completed <span className="pulse-habit-tag">{item.habits?.name}</span>
                       </div>
                    </div>
                 </motion.div>
               ))
             )}
          </motion.div>
        ) : (
          <motion.div key="list" initial={{ opacity: 0 }}>
            <div className="search-container">
              <Search className="search-icon" size={18} />
              <input placeholder="Search champions..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="search-input" />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {filteredUsers.map((u, index) => (
                <Link to={`/user/${u.id}`} key={u.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.02 }} className={`glass-card user-card ${u.id === user.id ? 'me' : ''}`}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ position: 'relative' }}>
                        <div className="user-avatar" style={{ border: u.id === user.id ? '2px solid var(--accent-tertiary)' : 'none' }}>
                          {u.name?.[0] || u.email?.[0].toUpperCase()}
                        </div>
                        {index < 3 && (
                          <div className="trophy-badge">
                            <Trophy size={12} color="white" />
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 style={{ fontSize: '1rem', fontWeight: '600' }}>{u.name || u.email}</h4>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Level {getLevel(u.total_xp || 0)} • {u.total_xp || 0} XP</p>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                      {u.id !== user.id && (
                        <button 
                          onClick={(e) => handleFollow(e, u.id)} className="follow-btn"
                          style={{ 
                            background: following.includes(u.id) ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255,255,255,0.05)', 
                            color: following.includes(u.id) ? 'var(--success)' : 'white'
                          }}
                        >
                          {following.includes(u.id) ? <CheckCircle size={14} /> : <PlusCircle size={14} />}
                          {following.includes(u.id) ? 'Following' : 'Follow'}
                        </button>
                      )}
                      <ChevronRight size={18} color="var(--text-secondary)" />
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Leaderboard
