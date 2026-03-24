import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, Sparkles, User, Palette } from 'lucide-react'
import { supabase } from '../lib/supabase'

const AvatarCustomizer = ({ profile, onUpdate }) => {
  const [skin, setSkin] = useState(profile.avatar_data?.skin || '#6366f1')
  const [saving, setSaving] = useState(false)

  const skins = ['#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4']

  const handleSave = async () => {
    setSaving(true)
    const newAvatar = { ...profile.avatar_data, skin }
    const { error } = await supabase
      .from('profiles')
      .update({ avatar_data: newAvatar })
      .eq('id', profile.id)
    
    if (!error) onUpdate(newAvatar)
    setSaving(false)
  }

  return (
    <div className="glass-card" style={{ padding: '1.5rem' }}>
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
        <Palette size={20} color="var(--accent-primary)" /> Avatar Workshop
      </h3>
      
      <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
        <div style={{ 
          width: '80px', 
          height: '80px', 
          borderRadius: '50%', 
          background: skin, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          boxShadow: '0 0 20px rgba(255,255,255,0.1)'
        }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50% 50% 10px 10px', background: 'rgba(255,255,255,0.2)', position: 'relative' }}>
             <div style={{ position: 'absolute', top: '10px', left: '8px', width: '4px', height: '4px', background: '#1e293b', borderRadius: '50%' }} />
             <div style={{ position: 'absolute', top: '10px', right: '8px', width: '4px', height: '4px', background: '#1e293b', borderRadius: '50%' }} />
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.8rem' }}>Choose your skin pigment:</p>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            {skins.map(s => (
              <button 
                key={s} 
                onClick={() => setSkin(s)}
                style={{ 
                  width: '32px', 
                  height: '32px', 
                  borderRadius: '50%', 
                  background: s, 
                  border: skin === s ? '3px solid white' : 'none',
                  cursor: 'pointer'
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <button 
        onClick={handleSave} 
        disabled={saving}
        className="btn btn-primary" 
        style={{ width: '100%', marginTop: '1.5rem' }}
      >
        {saving ? 'Forging...' : 'Save Appearance'}
      </button>
    </div>
  )
}

export default AvatarCustomizer
