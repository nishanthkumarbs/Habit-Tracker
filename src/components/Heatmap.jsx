import React from 'react'
import { eachDayOfInterval, subDays, format, isSameDay } from 'date-fns'
import './Heatmap.css'

const Heatmap = ({ logs = [] }) => {
  const today = new Date()
  const startDate = subDays(today, 364) // Last year
  
  const days = eachDayOfInterval({ start: startDate, end: today })
  
  const getLevel = (count) => {
    if (count === 0) return 0
    if (count < 2) return 1
    if (count < 4) return 2
    if (count < 6) return 3
    return 4
  }

  return (
    <div className="heatmap-container scroll-hide">
      <div className="heatmap-grid">
        {days.map(day => {
          const dateStr = format(day, 'yyyy-MM-dd')
          const count = logs.filter(l => l.completed_at === dateStr).length
          const level = getLevel(count)
          
          return (
            <div 
              key={dateStr}
              className={`heatmap-cell level-${level}`}
              title={`${dateStr}: ${count} activities`}
            />
          )
        })}
      </div>
       <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '8px', marginTop: '12px', fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
        <span>Less</span>
        <div className="heatmap-cell level-0" />
        <div className="heatmap-cell level-1" />
        <div className="heatmap-cell level-2" />
        <div className="heatmap-cell level-3" />
        <div className="heatmap-cell level-4" />
        <span>More</span>
      </div>
    </div>
  )
}

export default Heatmap
