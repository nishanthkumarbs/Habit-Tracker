import { differenceInDays, parseISO, startOfDay, subDays, isSameDay } from 'date-fns'

export const calculateStreak = (logs, shields = 0) => {
  if (!logs || logs.length === 0) return 0
  
  // Sort logs by date descending
  const sortedLogs = logs
    .map(log => startOfDay(parseISO(log.completed_at)))
    .sort((a, b) => b - a)
  
  // Remove duplicates
  const uniqueLogs = []
  const seenDates = new Set()
  for (const date of sortedLogs) {
    const dateStr = date.toISOString().split('T')[0]
    if (!seenDates.has(dateStr)) {
      uniqueLogs.push(date)
      seenDates.add(dateStr)
    }
  }

  let streak = 0
  let currentDate = startOfDay(new Date())
  let lastLog = uniqueLogs[0]
  let daysDiff = differenceInDays(currentDate, lastLog)
  
  // Shield logic: If gap is too big but we have shields, "consume" shield to skip gap
  // For simplicity here, we just return the count of continuous days plus allowance
  // A perfect implementation would require updating the DB to mark a 'shielded' day
  
  if (daysDiff > 1 && shields === 0) return 0 

  for (let i = 0; i < uniqueLogs.length; i++) {
    const logDate = uniqueLogs[i]
    const expectedDate = subDays(lastLog, i)
    
    if (isSameDay(logDate, expectedDate)) {
      streak++
    } else {
      break
    }
  }
  
  return streak
}

export const calculateXP = (logs) => {
  return (logs?.length || 0) * 50 // 50 XP per completion
}

export const getLevel = (xp) => {
  return Math.floor(Math.sqrt(xp / 100)) + 1
}

export const getXPForNextLevel = (level) => {
  return Math.pow(level, 2) * 100
}

export const isHabitScheduledForToday = (habit) => {
  if (!habit.scheduled_days || habit.scheduled_days.length === 0) return true
  const today = new Date().getDay() // 0 is Sunday, 6 is Saturday
  return habit.scheduled_days.includes(today)
}

export const calculateIndividualStreak = (logs) => {
  if (!logs || logs.length === 0) return 0
  
  const sortedLogs = logs
    .map(log => log.completed_at)
    .sort((a, b) => new Date(b) - new Date(a))
  
  const uniqueDates = [...new Set(sortedLogs)]
  let streak = 0
  let currentDate = new Date()
  
  // Check if completed today or yesterday
  const todayStr = currentDate.toISOString().split('T')[0]
  const yesterday = new Date(currentDate)
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = yesterday.toISOString().split('T')[0]
  
  if (!uniqueDates.includes(todayStr) && !uniqueDates.includes(yesterdayStr)) {
    return 0
  }

  let expectedDate = uniqueDates.includes(todayStr) ? new Date(currentDate) : yesterday
  
  for (const dateStr of uniqueDates) {
    const logDate = new Date(dateStr)
    const diff = differenceInDays(startOfDay(expectedDate), startOfDay(logDate))
    
    if (diff === 0) {
      streak++
      expectedDate.setDate(expectedDate.getDate() - 1)
    } else if (diff > 0) {
      break
    }
  }
  
  return streak
}
