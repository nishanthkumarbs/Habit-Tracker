import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Book, Lock, Star, ChevronLeft } from 'lucide-react'
import { getLevel } from '../lib/utils'
import { Link } from 'react-router-dom'
import './WorldLore.css'

const loreEntries = [
  { id: 1, level: 0, title: "The Advent of Discipline", text: "Before the maps were drawn, there was only The Sloth. It covered the lands in a heavy fog of 'Maybe Tomorrow'. But then, the first Guardians arose, armed with the Simple Checkmark...", icon: "📜" },
  { id: 2, level: 3, title: "The Rise of Tribes", text: "Guardians soon realized that a lone spark fades, but a bonfire endures. They gathered in Tribes, sharing their fire to keep the Sloth King at bay in the deep mountain passes.", icon: "🛡️" },
  { id: 3, level: 5, title: "The Alchemist's Secret", text: "In the Great Bazaar, an alchemist discovered that progress could be distilled into Gems. This allowed Guardians to forge actual gear from their consistency.", icon: "💎" },
  { id: 4, level: 10, title: "The Prophecy of Mastery", text: "It is said that one who reaches Level 50 in all categories will transcend the material world and become a being of Pure Focus, capable of warping time itself.", icon: "✨" }
]

const WorldLore = ({ user }) => {
  const [level, setLevel] = useState(0)

  useEffect(() => {
    const fetchLevel = async () => {
      const { data } = await supabase.from('profiles').select('total_xp').eq('id', user.id).single()
      if (data) setLevel(getLevel(data.total_xp || 0))
    }
    fetchLevel()
  }, [])

  return (
    <div className="fade-in lore-container">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
         <Link to="/stats" style={{ color: 'var(--text-secondary)' }}><ChevronLeft /></Link>
         <h2 style={{ fontSize: '1.5rem', fontWeight: '800' }}>Chronicles of Habit</h2>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {loreEntries.map(entry => {
          const isLocked = level < entry.level
          return (
            <div key={entry.id} className={`glass-card lore-card ${isLocked ? 'locked' : ''}`}>
              {isLocked && (
                <div className="lock-overlay">
                  <Lock size={32} color="white" />
                  <span style={{ fontWeight: '700', marginTop: '0.5rem' }}>Requires Level {entry.level}</span>
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <span className="book-icon">{entry.icon}</span>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>{entry.title}</h3>
              </div>
              <p className="lore-text">{entry.text}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default WorldLore
