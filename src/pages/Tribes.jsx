import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Users, Shield, Trophy, MessageSquare, Plus, UserPlus, Send, Target, Zap } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { getLevel } from '../lib/utils'
import './Tribes.css'
import './BossRaid.css'

const Tribes = ({ user }) => {
  const [mytribe, setMytribe] = useState(null)
  const [members, setMembers] = useState([])
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [tribeName, setTribeName] = useState('')
  const [msgInput, setMsgInput] = useState('')

  useEffect(() => {
    fetchTribe()
  }, [])

  const fetchTribe = async () => {
    try {
      const { data: memberData, error } = await supabase
        .from('tribe_members')
        .select('*, tribes(*)')
        .eq('user_id', user.id)
        .maybeSingle()
      
      if (error) {
        if (error.code !== 'PGRST116') console.error('Tribe fetch error:', error)
        setMytribe(null)
        setLoading(false)
        return
      }
      
      if (memberData) {
        setMytribe(memberData.tribes)
        const { data: membersList } = await supabase
          .from('tribe_members')
          .select('*, profiles(*)')
          .eq('tribe_id', memberData.tribe_id)
        setMembers(membersList || [])

        const { data: msgList } = await supabase
          .from('tribe_messages')
          .select('*, profiles(name)')
          .eq('tribe_id', memberData.tribe_id)
          .order('created_at', { ascending: true })
        setMessages(msgList || [])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    if (!tribeName.trim()) return
    const { data: tribe } = await supabase.from('tribes').insert({ name: tribeName, creator_id: user.id }).select().single()
    if (tribe) {
      await supabase.from('tribe_members').insert({ tribe_id: tribe.id, user_id: user.id, role: 'creator' })
      fetchTribe()
    }
  }

  const postMessage = async () => {
    if (!msgInput.trim()) return
    await supabase.from('tribe_messages').insert({ tribe_id: mytribe.id, user_id: user.id, content: msgInput })
    setMsgInput('')
    fetchTribe()
  }

  if (loading) return <p>Gathering the tribe...</p>

  return (
    <div className="fade-in tribes-container">
      {!mytribe ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <Shield size={48} color="var(--accent-tertiary)" style={{ marginBottom: '1.5rem' }} />
          <h2 style={{ marginBottom: '1rem' }}>Strength in Numbers</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
            Tribes are close-knit groups where you track goals together. Join a tribe to unlock group rewards and accountability.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
             <button onClick={() => setShowCreate(true)} className="btn btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <Plus size={20} /> Create a Tribe
             </button>
             <button className="btn" style={{ background: 'rgba(255,255,255,0.05)', color: 'white', width: '100%', border: '1px solid var(--surface-border)' }}>
                Have an Invite Code?
             </button>
          </div>

          <AnimatePresence>
            {showCreate && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} style={{ overflow: 'hidden', marginTop: '1.5rem' }}>
                 <input 
                   placeholder="Enter Tribe Name..." 
                   className="input-field" 
                   value={tribeName} 
                   onChange={e => setTribeName(e.target.value)} 
                   style={{ background: 'var(--bg-color)', marginBottom: '1rem', width: '100%' }}
                 />
                 <button onClick={handleCreate} className="btn btn-primary" style={{ width: '100%' }}>Establish Tribe</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        <div className="fade-in">
          <div className="glass-card tribe-hero-card">
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                   <h2 style={{ fontSize: '1.5rem' }}>{mytribe.name}</h2>
                   <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Invite Code: <span className="tribe-code-badge">{mytribe.invite_code}</span></p>
                </div>
                <Users size={24} color="var(--accent-tertiary)" />
             </div>
             <div className="tribal-stats">
                 <div className="glass-card" style={{ padding: '0.8rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: '800' }}>{members.length}</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>WARRIORS</div>
                 </div>
                 <div className="glass-card" style={{ padding: '0.8rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--warning)' }}>
                       {members.reduce((acc, m) => acc + (m.profiles?.total_xp || 0), 0)}
                    </div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>TOTAL XP</div>
                 </div>
             </div>
          </div>

          <div className="glass-card boss-raid-card fade-in">
             <div className="boss-sprite">👹</div>
             <div style={{ textAlign: 'center' }}>
                <h4 style={{ color: '#ef4444', fontWeight: '800' }}>BOSS: THE SLOTH KING</h4>
                <p style={{ fontSize: '0.7rem', opacity: 0.7 }}>Collective HP: {mytribe.boss_hp !== undefined ? mytribe.boss_hp : 10000} / 10000</p>
             </div>
             <div className="boss-health-bar">
                <div className="boss-health-fill" style={{ width: `${Math.max(0, ((mytribe.boss_hp !== undefined ? mytribe.boss_hp : 10000) / 10000) * 100)}%` }} />
             </div>
             <p style={{ fontSize: '0.75rem', textAlign: 'center', fontStyle: 'italic' }}>
                Every habit your tribe completes deals 50 DMG. Defeat him by Sunday for the **"Dragonslayer"** badge!
             </p>
          </div>

          <div className="glass-card fortress-card fade-in">
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                   <Shield size={18} color="var(--accent-primary)" /> Tribe Fortress
                </h4>
                <div className="fortress-level">LVL 1</div>
             </div>
             <div className="fortress-visual">🏰</div>
             <div className="resource-grid">
                <div className="res-item">🪵 {mytribe.fortress_wood || 0} Wood</div>
                <div className="res-item">🪨 {mytribe.fortress_stone || 0} Stone</div>
             </div>
             <div className="fortress-progress-label">Building "The Grand Citadel" -  {Math.min(100, Math.floor(((mytribe.fortress_wood||0) + (mytribe.fortress_stone||0)) / 5))}%</div>
             <div className="boss-health-bar" style={{ height: '8px', background: 'var(--surface-border)' }}>
                <div className="boss-health-fill" style={{ width: `${Math.min(100, (((mytribe.fortress_wood||0) + (mytribe.fortress_stone||0)) / 5))}%`, background: 'var(--accent-primary)' }} />
             </div>
             <p style={{ fontSize: '0.7rem', opacity: 0.6, marginTop: '0.8rem', textAlign: 'center' }}>
                Complete habits to earn building materials. Constructing defensive towers reduces Boss damage to the tribe!
             </p>
          </div>

          <h3 style={{ margin: '1.5rem 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Trophy size={20} /> Tribal Standings</h3>
          <div className="tribal-leaderboard">
             {members.sort((a,b) => (b.profiles?.total_xp || 0) - (a.profiles?.total_xp || 0)).map((m, i) => (
               <div key={m.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1.2rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    <span style={{ fontSize: '0.8rem', opacity: 0.4 }}>#{i+1}</span>
                    <span style={{ fontWeight: '600' }}>{m.profiles?.name}</span>
                  </div>
                  <span style={{ fontSize: '0.8rem', fontWeight: '800', color: 'var(--warning)' }}>{m.profiles?.total_xp || 0} XP</span>
               </div>
             ))}
          </div>

          <h3 style={{ margin: '2rem 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MessageSquare size={20} /> Tribal Council</h3>
          <div className="glass-card" style={{ padding: '1rem' }}>
             <div className="tribe-msg-board scroll-hide">
                {messages.length === 0 ? (
                  <p style={{ textAlign: 'center', opacity: 0.5, fontSize: '0.8rem', marginTop: '4rem' }}>No messages yet. Send a rally cry!</p>
                ) : (
                  messages.map(m => (
                    <div key={m.id} className="msg-item">
                       <span className="msg-user">{m.profiles?.name}</span>
                       <div className="msg-content">{m.content}</div>
                    </div>
                  ))
                )}
             </div>
             <div className="msg-input-group">
                <input placeholder="Rally the tribe..." className="chat-input" value={msgInput} onChange={e => setMsgInput(e.target.value)} />
                <button onClick={postMessage} className="send-btn"><Send size={18} /></button>
             </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Tribes
