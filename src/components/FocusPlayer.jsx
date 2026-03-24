import React, { useState, useRef, useEffect } from 'react'
import { Play, Pause, Music, Volume2, SkipForward } from 'lucide-react'
import './FocusPlayer.css'

const FocusPlayer = ({ level = 1 }) => {
  const [isPlaying, setIsPlaying] = useState(false)
  const audioRef = useRef(null)

  // Biome-specific royalty-free tracks
  const tracks = {
    forest: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=nature-ambient-forest-sounds-8367.mp3',
    desert: 'https://cdn.pixabay.com/download/audio/2021/08/09/audio_88c7a2146c.mp3?filename=mystical-oriental-desert-1234.mp3',
    void: 'https://cdn.pixabay.com/download/audio/2022/03/10/audio_c8c886e235.mp3?filename=deep-space-ambient-5678.mp3'
  }

  const currentBiome = level < 5 ? 'forest' : (level < 10 ? 'desert' : 'void')
  const trackUrl = tracks[currentBiome]

  const togglePlay = () => {
    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play().catch(e => console.log("User interaction required"))
    }
    setIsPlaying(!isPlaying)
  }

  return (
    <div className="focus-player fade-in">
      <div className="visualizer">
        {[1, 2, 3, 4].map(i => (
          <div 
            key={i} 
            className={`v-bar ${isPlaying ? 'active' : ''}`} 
            style={{ animationDelay: `${i * 0.1}s` }} 
          />
        ))}
      </div>
      
      <button onClick={togglePlay} className="focus-btn">
        {isPlaying ? <Pause size={16} /> : <Play size={16} />}
      </button>

      <span style={{ fontSize: '0.65rem', fontWeight: '700', letterSpacing: '0.05em', opacity: 0.7 }}>
        FOCUS AUDIO
      </span>

      <audio 
        ref={audioRef} 
        src={trackUrl} 
        loop
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
    </div>
  )
}

export default FocusPlayer
