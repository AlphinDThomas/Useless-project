import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy, Coffee, Pizza, Heart, TrendingUp, Zap, Star, Target, Award, Clock, AlertTriangle } from 'lucide-react';
import { 
  getRandomBunkSuggestion, 
  getLifeOutcome, 
  getCrushCorrelationScore, 
  convertToFunUnits,
  calculateCurrentAttendance
} from '../utils/calculations';

const FunSidebar = ({ isOpen, onClose, attendance, timetable, semesterData, currentAttendanceData: propCurrentAttendanceData }) => {
  const [showAchievements, setShowAchievements] = useState(false);
  const [bunkSuggestion, setBunkSuggestion] = useState('');
  const [currentAttendanceData, setCurrentAttendanceData] = useState(propCurrentAttendanceData);

  // Update local state when prop changes
  useEffect(() => {
    setCurrentAttendanceData(propCurrentAttendanceData);
  }, [propCurrentAttendanceData]);

  // Refresh current attendance data when attendance changes
  useEffect(() => {
    if (timetable && attendance && semesterData) {
      const data = calculateCurrentAttendance(timetable, attendance, semesterData);
      setCurrentAttendanceData(data);
    }
  }, [attendance, timetable, semesterData]);

  // Calculate current attendance data if not provided
  useEffect(() => {
    if (!propCurrentAttendanceData && timetable && attendance && semesterData) {
      const data = calculateCurrentAttendance(timetable, attendance, semesterData);
      setCurrentAttendanceData(data);
    }
  }, [propCurrentAttendanceData, timetable, attendance, semesterData]);

  // Refresh data at midnight
  useEffect(() => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const timeUntilMidnight = tomorrow.getTime() - now.getTime();
    
    const timer = setTimeout(() => {
      if (timetable && attendance && semesterData) {
        const data = calculateCurrentAttendance(timetable, attendance, semesterData);
        setCurrentAttendanceData(data);
      }
    }, timeUntilMidnight);

    return () => clearTimeout(timer);
  }, [timetable, attendance, semesterData]);

  const generateBunkSuggestion = () => {
    setBunkSuggestion(getRandomBunkSuggestion());
  };

  const calculateAttendancePercentage = () => {
    if (!timetable || !attendance || Object.keys(attendance).length === 0) {
      return 0;
    }

    let totalPeriods = 0;
    let attendedPeriods = 0;

    Object.values(attendance).forEach(dayAttendance => {
      if (typeof dayAttendance === 'object' && dayAttendance !== null) {
        Object.values(dayAttendance).forEach(isPresent => {
          totalPeriods++;
          if (isPresent) attendedPeriods++;
        });
      }
    });

    return totalPeriods > 0 ? Math.round((attendedPeriods / totalPeriods) * 100) : 0;
  };

  const attendancePercentage = currentAttendanceData?.currentAttendance || calculateAttendancePercentage();
  const lifeOutcome = getLifeOutcome(attendancePercentage);
  const crushScore = getCrushCorrelationScore(attendancePercentage);

  const achievements = [
    {
      id: 1,
      title: "First Bunk",
      description: "Skipped your first class",
      icon: "🎯",
      unlocked: Object.keys(attendance).length > 0,
      color: "bg-blue-500"
    },
    {
      id: 2,
      title: "Bunk Master",
      description: "Used 10 bunks",
      icon: "👑",
      unlocked: attendancePercentage < 90,
      color: "bg-purple-500"
    },
    {
      id: 3,
      title: "Perfect Attendance",
      description: "100% attendance for a week",
      icon: "⭐",
      unlocked: attendancePercentage === 100,
      color: "bg-yellow-500"
    },
    {
      id: 4,
      title: "Strategic Bunker",
      description: "Bunked only difficult subjects",
      icon: "🧠",
      unlocked: attendancePercentage < 80,
      color: "bg-green-500"
    },
    {
      id: 5,
      title: "Ghost Student",
      description: "Less than 50% attendance",
      icon: "👻",
      unlocked: attendancePercentage < 50,
      color: "bg-gray-500"
    }
  ];

  const unlockedAchievements = achievements.filter(achievement => achievement.unlocked);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/50"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Sidebar */}
          <motion.div
            className="relative w-full max-w-md bg-gradient-to-b from-purple-900 via-pink-900 to-red-900 text-white shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/20">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-pink-400 bg-clip-text text-transparent">
                🎭 Bunk Buddy
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(100vh-120px)]">
              {/* Quick Actions */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-yellow-300">🚀 Quick Actions</h3>
                
                {/* Bunk Suggestion */}
                <motion.button
                  onClick={generateBunkSuggestion}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 p-4 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center space-x-3">
                    <Zap className="w-6 h-6 text-yellow-300" />
                    <span className="font-medium">Get Bunk Suggestion</span>
                  </div>
                </motion.button>

                {bunkSuggestion && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white/10 p-4 rounded-xl border border-white/20"
                  >
                    <p className="text-center text-lg">{bunkSuggestion}</p>
                  </motion.div>
                )}

                {/* View Achievements */}
                <motion.button
                  onClick={() => setShowAchievements(true)}
                  className="w-full bg-gradient-to-r from-green-600 to-teal-600 p-4 rounded-xl hover:from-green-700 hover:to-teal-700 transition-all duration-300 transform hover:scale-105"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center space-x-3">
                    <Trophy className="w-6 h-6 text-yellow-300" />
                    <span className="font-medium">View Achievements</span>
                  </div>
                </motion.button>
              </div>

              {/* Today's Classes & Bunking Recommendations */}
              {currentAttendanceData && currentAttendanceData.todayClasses.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-yellow-300">📅 Today's Classes</h3>
                  
                  <div className="space-y-3">
                    {currentAttendanceData.bunkingRecommendations.map((rec, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`p-4 rounded-xl border-2 ${
                          rec.canBunk 
                            ? 'bg-green-500/20 border-green-400/50' 
                            : 'bg-red-500/20 border-red-400/50'
                        }`}
                      >
                        <div className="flex items-start space-x-3">
                          <div className={`p-2 rounded-full ${
                            rec.canBunk ? 'bg-green-500/30' : 'bg-red-500/30'
                          }`}>
                            {rec.canBunk ? (
                              <Clock className="w-4 h-4 text-green-400" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-red-400" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-medium text-white">{rec.subject}</span>
                              <div className="flex items-center space-x-2">
                                <span className="text-xs text-gray-300">
                                  {rec.currentSubjectAttendance}% → {rec.newAttendance}%
                                </span>
                                <span className={`text-xs px-2 py-1 rounded-full ${
                                  rec.canBunk ? 'bg-green-500/50 text-green-100' : 'bg-red-500/50 text-red-100'
                                }`}>
                                  {rec.canBunk ? 'Safe' : 'Required'}
                                </span>
                              </div>
                            </div>
                            <p className={`text-sm ${
                              rec.canBunk ? 'text-green-300' : 'text-red-300'
                            }`}>
                              {rec.message}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Current Attendance Summary */}
                  <div className="bg-white/10 p-4 rounded-xl border border-white/20">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-300">Overall Attendance</span>
                      <span className="text-sm text-gray-300">
                        {currentAttendanceData.attendedHours}/{currentAttendanceData.totalHoursTillToday} hours
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-500 ${
                          attendancePercentage >= 75 ? 'bg-green-500' : 
                          attendancePercentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${Math.min(100, attendancePercentage)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>0%</span>
                      <span>75%</span>
                      <span>100%</span>
                    </div>
                  </div>

                  {/* Subject-Specific Attendance */}
                  {currentAttendanceData.subjectAttendance && Object.keys(currentAttendanceData.subjectAttendance).length > 0 && (
                    <div className="bg-white/10 p-4 rounded-xl border border-white/20">
                      <h4 className="text-sm font-medium text-gray-300 mb-3">📚 Subject Attendance</h4>
                      <div className="space-y-2">
                        {Object.entries(currentAttendanceData.subjectAttendance).map(([subject, stats]) => (
                          <div key={subject} className="flex items-center justify-between">
                            <span className="text-sm text-gray-300">{subject}</span>
                            <div className="flex items-center space-x-2">
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                stats.attendance >= 75 ? 'bg-green-500/50 text-green-100' : 
                                stats.attendance >= 60 ? 'bg-yellow-500/50 text-yellow-100' : 'bg-red-500/50 text-red-100'
                              }`}>
                                {Math.round(stats.attendance)}%
                              </span>
                              <span className="text-xs text-gray-400">
                                {stats.attendedHours}/{stats.totalHours}h
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Stats Overview */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-yellow-300">📊 Your Stats</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/10 p-4 rounded-xl text-center">
                    <div className="text-2xl font-bold text-green-400">{attendancePercentage}%</div>
                    <div className="text-sm text-gray-300">Current Attendance</div>
                    {currentAttendanceData && (
                      <div className="text-xs text-gray-400 mt-1">
                        {currentAttendanceData.attendedHours}/{currentAttendanceData.totalHoursTillToday} hours
                      </div>
                    )}
                  </div>
                  
                  <div className="bg-white/10 p-4 rounded-xl text-center">
                    <div className="text-2xl font-bold text-pink-400">{unlockedAchievements.length}</div>
                    <div className="text-sm text-gray-300">Achievements</div>
                  </div>
                </div>

                {/* Additional Stats */}
                {currentAttendanceData && currentAttendanceData.todayClasses.length > 0 && (
                  <div className="bg-white/10 p-4 rounded-xl border border-white/20">
                    <div className="flex items-center space-x-2 mb-2">
                      <Clock className="w-5 h-5 text-blue-300" />
                      <span className="font-medium text-blue-300">Today's Schedule</span>
                    </div>
                    <div className="space-y-2">
                      {currentAttendanceData.todayClasses.map((cls, index) => (
                        <div key={index} className="flex items-center justify-between text-sm">
                          <span className="text-gray-300">{cls.subject}</span>
                          <span className="text-gray-400">{cls.hours}h</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Life Outcome */}
                <div className="bg-white/10 p-4 rounded-xl border border-white/20">
                  <div className="flex items-center space-x-2 mb-2">
                    <Target className="w-5 h-5 text-yellow-300" />
                    <span className="font-medium text-yellow-300">Life Outcome</span>
                  </div>
                  <p className="text-sm">{lifeOutcome}</p>
                </div>

                {/* Crush Score */}
                <div className="bg-white/10 p-4 rounded-xl border border-white/20">
                  <div className="flex items-center space-x-2 mb-2">
                    <Heart className="w-5 h-5 text-pink-300" />
                    <span className="font-medium text-pink-300">Crush Correlation</span>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-pink-400">{Math.round(crushScore.score)}%</div>
                    <p className="text-sm text-gray-300">{crushScore.message}</p>
                  </div>
                </div>
              </div>

              {/* Fun Facts */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-yellow-300">🎉 Fun Facts</h3>
                
                <div className="space-y-3">
                  <div className="bg-white/10 p-3 rounded-xl">
                    <div className="flex items-center space-x-2">
                      <Coffee className="w-4 h-4 text-orange-400" />
                      <span className="text-sm">Coffee consumed: {convertToFunUnits(attendancePercentage, 'coffee')}</span>
                    </div>
                  </div>
                  
                  <div className="bg-white/10 p-3 rounded-xl">
                    <div className="flex items-center space-x-2">
                      <Pizza className="w-4 h-4 text-red-400" />
                      <span className="text-sm">Pizzas earned: {convertToFunUnits(100 - attendancePercentage, 'pizzas')}</span>
                    </div>
                  </div>
                  
                  <div className="bg-white/10 p-3 rounded-xl">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4 text-green-400" />
                      <span className="text-sm">Productivity: {attendancePercentage > 80 ? 'High' : attendancePercentage > 60 ? 'Medium' : 'Low'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Achievements Modal */}
          <AnimatePresence>
            {showAchievements && (
              <motion.div
                className="fixed inset-0 z-60 flex items-center justify-center p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <motion.div
                  className="absolute inset-0 bg-black/70"
                  onClick={() => setShowAchievements(false)}
                />
                
                <motion.div
                  className="relative bg-gradient-to-br from-purple-900 via-pink-900 to-red-900 text-white rounded-2xl p-6 max-w-md w-full max-h-[80vh] overflow-y-auto"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-yellow-300">🏆 Achievements</h2>
                    <button
                      onClick={() => setShowAchievements(false)}
                      className="p-2 hover:bg-white/20 rounded-full transition-colors"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {achievements.map((achievement) => (
                      <motion.div
                        key={achievement.id}
                        className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                          achievement.unlocked
                            ? `${achievement.color} border-white/30`
                            : 'bg-gray-800/50 border-gray-600 text-gray-400'
                        }`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: achievement.id * 0.1 }}
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">{achievement.icon}</span>
                          <div className="flex-1">
                            <h3 className={`font-semibold ${achievement.unlocked ? 'text-white' : 'text-gray-400'}`}>
                              {achievement.title}
                            </h3>
                            <p className={`text-sm ${achievement.unlocked ? 'text-gray-200' : 'text-gray-500'}`}>
                              {achievement.description}
                            </p>
                          </div>
                          {achievement.unlocked && (
                            <Award className="w-6 h-6 text-yellow-400" />
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="mt-6 text-center">
                    <p className="text-sm text-gray-300">
                      {unlockedAchievements.length} of {achievements.length} achievements unlocked
                    </p>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FunSidebar; 