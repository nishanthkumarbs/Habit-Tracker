import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { ShoppingBag, Zap, Shield, Star, Award, Gem, Lock } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import './Bazaar.css'

const items = [
  { id: 'sword_1', name: 'Iron Sword', icon: '⚔️', price: 100, category: 'accessory' },
  { id: 'shield_1', name: 'Wooden Shield', icon: '🛡️', price: 150, category: 'accessory' },
  { id: 'hat_1', name: 'Wizard Hat', icon: '🧙', price: 300, category: 'accessory' },
  { id: 'pet_1', name: 'Dragonling', icon: '🐉', price: 1000, category: 'pet' },
  { id: 'pet_2', name: 'Ghost Cat', icon: '👻', price: 500, category: 'pet' },
  { id: 'aura_1', name: 'Holy Aura', icon: '✨', price: 2000, category: 'aura' },
  { id: 'shield_streak', name: 'Streak Shield', icon: '🛡️', price: 250, category: 'consumable', description: 'Protects one streak from resetting.' },
  { id: 'landmark_statue', name: 'Ancient Statue', icon: '🗿', price: 1500, category: 'landmark' },
  { id: 'landmark_tower', name: 'Guardian Tower', icon: '🗼', price: 3000, category: 'landmark' },
  { id: 'mythic_wings', name: 'Wings of Focus', icon: '🕊️', price: 1, category: 'mythic', description: 'Requires 1 Mythic Ember.' },
  { id: 'mythic_crown', name: 'Imperial Crown', icon: '👑', price: 5, category: 'mythic', description: 'Requires 5 Mythic Embers.' }
]

const Bazaar = ({ user }) => {
  const [profile, setProfile] = useState(null)
  const [gems, setGems] = useState(0)

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    if (data) {
      setProfile(data)
      setGems(data.gems || 0)
    }
  }

  const handleBuy = async (item) => {
    if (gems < item.price) return alert("Not enough gems! Keep crushing habits to earn more.")
    
    const newGems = gems - item.price

    if (item.category === 'consumable') {
      const { error } = await supabase
        .from('profiles')
        .update({ 
           streak_shields: (profile.streak_shields || 0) + 1,
           gems: newGems
        })
        .eq('id', user.id)
      
      if (!error) {
        if ('vibrate' in navigator) navigator.vibrate(50)
        alert(`Shield Activated! You now have ${(profile.streak_shields || 0) + 1} shields.`)
        fetchProfile()
      }
      return
    }

    const newInventory = [...(profile.inventory || []), item.id]
    const { error } = await supabase
      .from('profiles')
      .update({ 
         inventory: newInventory,
         gems: newGems
      })
      .eq('id', user.id)
    
    if (!error) {
       if ('vibrate' in navigator) navigator.vibrate(50)
       alert(`You bought the ${item.name}! Check your Profile Gear.`)
       fetchProfile()
    }
  }

  return (
    <div className="fade-in bazaar-container">
      <div className="glass-card gem-balance-card">
        <div>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '0.2rem' }}>The Grand Bazaar</h3>
          <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>Exchange your discipline for mythical upgrades.</p>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <div className="price-tag" style={{ fontSize: '1rem' }}>
             <Shield size={20} color="#ef4444" /> {profile?.streak_shields || 0}
          </div>
          <div className="gem-count">
             <Gem size={28} /> {gems}
          </div>
        </div>
      </div>

      <div className="shop-grid">
        {items.map(item => {
          const isOwned = profile?.inventory?.includes(item.id)
          return (
            <div key={item.id} className="glass-card shop-item-card">
              <div className="item-icon-box">{item.icon}</div>
              <span style={{ fontSize: '0.85rem', fontWeight: '700' }}>{item.name}</span>
              <div className="price-tag">
                 <Gem size={12} /> {item.price}
              </div>
              <button 
                disabled={isOwned || gems < item.price}
                onClick={() => handleBuy(item)}
                className="buy-btn btn-primary"
                style={{ background: isOwned ? 'var(--success)' : (gems < item.price ? 'rgba(255,255,255,0.05)' : 'var(--accent-primary)') }}
              >
                {isOwned ? 'OWNED' : 'PURCHASE'}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Bazaar
