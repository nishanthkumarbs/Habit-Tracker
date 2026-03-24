import React, { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { Send, Bot, Sparkles, Brain, Zap, Target } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import './AICoach.css'

const AICoach = ({ user }) => {
  const [messages, setMessages] = useState([
    { id: '1', type: 'ai', text: "Hello! I'm your AI Habit Scientist. I've analyzed your recent data. How can I help you optimize your routines today?" }
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [stats, setStats] = useState([])
  const chatEndRef = useRef(null)

  useEffect(() => {
    fetchStats()
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const fetchStats = async () => {
    const { data } = await supabase
      .from('habit_logs')
      .select('*, habits(category)')
      .eq('user_id', user.id)
    if (data) setStats(data)
  }

  const handleSend = async (text = input) => {
    if (!text.trim()) return
    
    setMessages(prev => [...prev, { id: Date.now().toString(), type: 'user', text }])
    setInput('')
    setIsTyping(true)

    // Mock AI logic based on user data
    setTimeout(() => {
      let aiResponse = ""
      const categories = ['Health', 'Growth', 'Mind', 'Work', 'Social', 'Other']
      const counts = categories.map(cat => ({ 
        cat, 
        count: stats.filter(l => l.habits?.category === cat).length 
      })).sort((a,b) => a.count - b.count)

      if (text.toLowerCase().includes('improve') || text.toLowerCase().includes('weakest')) {
        const weakest = counts[0]
        aiResponse = `Based on your logs, your **${weakest.cat}** category is currently your priority growth area. You've only logged ${weakest.count} activities there this month. Shall we set up a small "micro-habit" to start building momentum?`
      } else if (text.toLowerCase().includes('morning')) {
        aiResponse = "A perfect morning starts the night before. Try the '10-3-2-1' rule: No caffeine 10 hours before bed, no food 3, no work 2, and no screens 1 hour before sleep. Which one do you want to try tonight?"
      } else if (text.toLowerCase().includes('streak')) {
        aiResponse = "Streaks are powerful because they lower the cognitive cost of starting. Even if you do just 1 minute of a habit, keep the streak alive! Consistency beats intensity in the long run. 🔥"
      } else {
        aiResponse = "That's a great question! Research shows that habit stacking—attaching a new habit to an existing one—is the most effective way to change behavior. What's one thing you do every day without fail?"
      }

      setMessages(prev => [...prev, { id: (Date.now()+1).toString(), type: 'ai', text: aiResponse }])
      setIsTyping(false)
    }, 1500)
  }

  const suggestions = [
    "What's my weakest category?",
    "Give me a morning routine",
    "How to keep a streak?",
    "What is habit stacking?"
  ]

  return (
    <div className="fade-in coach-container">
      <div className="glass-card" style={{ marginBottom: '1rem', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--accent-primary)' }}>
          <Brain size={20} /> AI Coaching Portal
        </h3>
      </div>

      <div className="chat-window scroll-hide">
        {messages.map(m => (
          <motion.div 
            key={m.id}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={`chat-bubble ${m.type}`}
          >
            {m.type === 'ai' && <Bot size={14} style={{ marginBottom: '0.4rem', opacity: 0.5 }} />}
            <div dangerouslySetInnerHTML={{ __html: m.text.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>') }} />
          </motion.div>
        ))}
        {isTyping && (
          <div className="chat-bubble ai" style={{ opacity: 0.5 }}>
            Scientist is thinking...
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="suggestion-chips scroll-hide">
        {suggestions.map(s => (
          <button key={s} onClick={() => handleSend(s)} className="chip">{s}</button>
        ))}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); handleSend() }} className="chat-input-container">
        <input 
          placeholder="Ask your coach anything..."
          className="chat-input"
          value={input}
          onChange={e => setInput(e.target.value)}
        />
        <button type="submit" className="send-btn">
          <Send size={20} />
        </button>
      </form>
    </div>
  )
}

export default AICoach
