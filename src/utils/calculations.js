import { differenceInWeeks, isWeekend, addDays, format, isAfter, isBefore, startOfDay } from 'date-fns';

export function calculateWeeks(startDate, endDate) {
  if (!startDate || !endDate) return 0;
  
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  // Calculate total days between start and end
  const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  
  // Calculate working weeks (Monday-Friday)
  let workingDays = 0;
  let currentDate = new Date(start);
  
  for (let i = 0; i <= totalDays; i++) {
    const dayOfWeek = currentDate.getDay();
    if (dayOfWeek >= 1 && dayOfWeek <= 5) { // Monday = 1, Friday = 5
      workingDays++;
    }
    currentDate = addDays(currentDate, 1);
  }
  
  return Math.ceil(workingDays / 5); // Convert working days to weeks
}

export function calculateAttendance(timetable, attendance, totalWeeks) {
  if (!timetable || !totalWeeks) {
    return {
      overallAttendance: 0,
      totalBunksUsed: 0,
      totalBunksRemaining: 0,
      subjectStats: {}
    };
  }

  let totalPeriods = 0;
  let attendedPeriods = 0;
  const subjectStats = {};

  // Calculate total periods and attendance for each subject
  Object.entries(timetable).forEach(([dayName, daySchedule]) => {
    if (Array.isArray(daySchedule)) {
      daySchedule.forEach(period => {
        const subject = period.subject;
        const hours = period.hours;
        const totalSubjectPeriods = totalWeeks * hours;
        
        if (!subjectStats[subject]) {
          subjectStats[subject] = {
            totalPeriods: 0,
            attendedPeriods: 0,
            bunksUsed: 0,
            attendance: 0,
            maxBunks: 0,
            remainingBunks: 0
          };
        }
        
        subjectStats[subject].totalPeriods += totalSubjectPeriods;
        totalPeriods += totalSubjectPeriods;
      });
    }
  });

  // Calculate attendance for each subject
  Object.entries(attendance).forEach(([dateKey, dayAttendance]) => {
    if (typeof dayAttendance === 'object' && dayAttendance !== null) {
      Object.entries(dayAttendance).forEach(([periodId, isPresent]) => {
        if (typeof isPresent === 'boolean') {
          // Find the subject for this period
          Object.entries(timetable).forEach(([dayName, daySchedule]) => {
            if (Array.isArray(daySchedule)) {
              const period = daySchedule.find(p => p.id === periodId);
              if (period) {
                const subject = period.subject;
                if (subjectStats[subject]) {
                  if (isPresent) {
                    subjectStats[subject].attendedPeriods++;
                    attendedPeriods++;
                  } else {
                    subjectStats[subject].bunksUsed++;
                  }
                }
              }
            }
          });
        }
      });
    }
  });

  // Calculate percentages and remaining bunks for each subject
  Object.values(subjectStats).forEach(stats => {
    stats.attendance = stats.totalPeriods > 0 ? (stats.attendedPeriods / stats.totalPeriods) * 100 : 0;
    stats.maxBunks = Math.floor(stats.totalPeriods * 0.25); // 75% minimum attendance
    stats.remainingBunks = Math.max(0, stats.maxBunks - stats.bunksUsed);
  });

  const overallAttendance = totalPeriods > 0 ? (attendedPeriods / totalPeriods) * 100 : 0;
  const totalBunksUsed = Object.values(subjectStats).reduce((sum, stats) => sum + stats.bunksUsed, 0);
  const totalBunksRemaining = Object.values(subjectStats).reduce((sum, stats) => sum + stats.remainingBunks, 0);

  return {
    overallAttendance,
    totalBunksUsed,
    totalBunksRemaining,
    subjectStats
  };
}

export function getRandomBunkSuggestion() {
  const suggestions = [
    "Bunk today, it's a sunny day! ☀️",
    "Skipping maths improves your artistic vision by 23% 🎨",
    "Your bed is calling your name louder than the professor 📚",
    "Netflix has better plot development than this lecture 🍿",
    "Your future self will thank you for this strategic bunk ⏰",
    "The cafeteria food tastes better when you're not in class 🍕",
    "Your attendance percentage is like a diet - sometimes you need a cheat day 🎯",
    "Bunking builds character and resilience 💪",
    "The library is quieter when everyone else is in class 🤫",
    "Your pet needs attention more than this lecture 🐕"
  ];
  
  return suggestions[Math.floor(Math.random() * suggestions.length)];
}

export function getLifeOutcome(attendancePercentage) {
  if (attendancePercentage >= 95) return "Government agent with no social life 🕴️";
  if (attendancePercentage >= 90) return "Motivational speaker for bunkers 🎤";
  if (attendancePercentage >= 80) return "Professional Netflix critic 🍿";
  if (attendancePercentage >= 70) return "Owner of a stale bread bakery 🥖";
  if (attendancePercentage >= 60) return "Professional procrastinator ⏰";
  if (attendancePercentage >= 50) return "Master of excuses 🎭";
  if (attendancePercentage >= 40) return "Professional bunker 🏃‍♂️";
  if (attendancePercentage >= 30) return "Legendary ghost student 👻";
  if (attendancePercentage >= 20) return "Mythical creature 🦄";
  return "Probably graduated from the University of Life 🎓";
}

export function getCrushCorrelationScore(attendancePercentage) {
  const baseScore = Math.random() * 100;
  const attendanceBonus = attendancePercentage * 0.3;
  const finalScore = Math.min(100, baseScore + attendanceBonus);
  
  if (finalScore >= 90) return { score: finalScore, message: "Your crush definitely noticed you! 💕" };
  if (finalScore >= 70) return { score: finalScore, message: "Your crush might have noticed you... 🤔" };
  if (finalScore >= 50) return { score: finalScore, message: "Your crush probably thinks you're a ghost 👻" };
  return { score: finalScore, message: "Your crush doesn't know you exist 😅" };
}

export function convertToFunUnits(value, unitType) {
  const units = {
    attendance: { name: '🍌 bananas', ratio: 1 },
    bunks: { name: '🥟 samosas', ratio: 1 },
    coffee: { name: '☕ liters of coffee', ratio: 1 },
    pizzas: { name: '🍕 pizzas', ratio: 1 },
    memes: { name: '😂 memes', ratio: 1 }
  };
  
  const unit = units[unitType] || units.bananas;
  const convertedValue = Math.round(value / unit.ratio);
  
  return `${convertedValue} ${unit.name}`;
} 

export function calculateCurrentAttendance(timetable, attendance, semesterData) {
  if (!timetable || !semesterData || !semesterData.startDate) {
    return {
      currentAttendance: 0,
      totalHoursTillToday: 0,
      attendedHours: 0,
      todayClasses: [],
      bunkingRecommendations: [],
      subjectAttendance: {}
    };
  }

  const today = startOfDay(new Date());
  const semesterStart = startOfDay(new Date(semesterData.startDate));
  const semesterEnd = semesterData.endDate ? startOfDay(new Date(semesterData.endDate)) : null;

  // If semester hasn't started yet
  if (isBefore(today, semesterStart)) {
    return {
      currentAttendance: 0,
      totalHoursTillToday: 0,
      attendedHours: 0,
      todayClasses: [],
      bunkingRecommendations: [],
      subjectAttendance: {}
    };
  }

  // If semester has ended, use the end date
  const endDate = semesterEnd && isBefore(today, semesterEnd) ? today : semesterEnd || today;

  let totalHoursTillToday = 0;
  let attendedHours = 0;
  const todayClasses = [];
  const bunkingRecommendations = [];
  const subjectAttendance = {};

  // Get today's day name
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayDayName = dayNames[today.getDay()];

  // Calculate total hours and attendance up to today
  let currentDate = new Date(semesterStart);
  
  while (isBefore(currentDate, endDate) || currentDate.getTime() === endDate.getTime()) {
    const currentDayName = dayNames[currentDate.getDay()];
    
    // Only count weekdays (Monday-Friday)
    if (currentDate.getDay() >= 1 && currentDate.getDay() <= 5) {
      if (timetable[currentDayName] && Array.isArray(timetable[currentDayName])) {
        timetable[currentDayName].forEach(period => {
          const subject = period.subject;
          const hours = period.hours;
          
          totalHoursTillToday += hours;
          
          // Initialize subject tracking if not exists
          if (!subjectAttendance[subject]) {
            subjectAttendance[subject] = {
              totalHours: 0,
              attendedHours: 0,
              attendance: 0
            };
          }
          
          subjectAttendance[subject].totalHours += hours;
          
          // Check if we have attendance data for this date and period
          const dateKey = format(currentDate, 'yyyy-MM-dd');
          if (attendance[dateKey] && attendance[dateKey][period.id] === true) {
            attendedHours += hours;
            subjectAttendance[subject].attendedHours += hours;
          }
        });
      }
    }
    
    currentDate = addDays(currentDate, 1);
  }

  // Calculate attendance percentage for each subject
  Object.values(subjectAttendance).forEach(stats => {
    stats.attendance = stats.totalHours > 0 ? (stats.attendedHours / stats.totalHours) * 100 : 0;
  });

  // Get today's classes and calculate bunking recommendations
  if (timetable[todayDayName] && Array.isArray(timetable[todayDayName])) {
    timetable[todayDayName].forEach(period => {
      const subject = period.subject;
      const hours = period.hours;
      
      todayClasses.push({
        subject: subject,
        hours: hours,
        periodId: period.id,
        time: period.time || 'N/A'
      });

      // Get current attendance for this specific subject
      const subjectStats = subjectAttendance[subject];
      if (subjectStats) {
        const currentSubjectAttendance = subjectStats.attendance;
        
        // Calculate attendance if this specific subject class is bunked
        const attendanceIfBunked = subjectStats.totalHours > 0 ? 
          ((subjectStats.attendedHours) / (subjectStats.totalHours + hours)) * 100 : 0;
        
        if (attendanceIfBunked >= 75) {
          bunkingRecommendations.push({
            subject: subject,
            canBunk: true,
            message: `🎉 You can bunk ${subject} today and stay above 75%!`,
            newAttendance: Math.round(attendanceIfBunked),
            currentSubjectAttendance: Math.round(currentSubjectAttendance)
          });
        } else {
          bunkingRecommendations.push({
            subject: subject,
            canBunk: false,
            message: `⚠️ Attending ${subject} is required to stay above 75%!`,
            newAttendance: Math.round(attendanceIfBunked),
            currentSubjectAttendance: Math.round(currentSubjectAttendance)
          });
        }
      }
    });
  }

  const currentAttendance = totalHoursTillToday > 0 ? (attendedHours / totalHoursTillToday) * 100 : 0;

  return {
    currentAttendance: Math.round(currentAttendance),
    totalHoursTillToday,
    attendedHours,
    todayClasses,
    bunkingRecommendations,
    subjectAttendance
  };
} 