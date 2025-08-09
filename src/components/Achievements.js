import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Award, Target, Zap, Heart, Crown, Medal } from 'lucide-react';

const Achievements = ({ isOpen, onClose, attendance, timetable, semesterData }) => {
  const [selectedAchievement, setSelectedAchievement] = useState(null);

  if (!attendance || !timetable || !semesterData) {
    return null;
  }

  // Calculate basic stats
  const totalDays = Object.keys(attendance).length;
  const totalPeriods = Object.values(attendance).reduce((sum, day) => {
    return sum + Object.keys(day).length;
  }, 0);
  const presentPeriods = Object.values(attendance).reduce((sum, day) => {
    return sum + Object.values(day).filter(present => present).length;
  }, 0);
  const overallAttendance = totalPeriods > 0 ? (presentPeriods / totalPeriods) * 100 : 0;

  // Define achievements
  const achievements = [
    {
      id: 'first_day',
      title: 'First Day Hero',
      description: 'Attended your first class',
      emoji: '🎯',
      icon: Target,
      unlocked: totalDays > 0,
      rarity: 'common'
    },
    {
      id: 'perfect_day',
      title: 'Perfect Day',
      description: 'Attended all classes in a single day',
      emoji: '⭐',
      icon: Star,
      unlocked: Object.values(attendance).some(day => 
        Object.values(day).every(present => present)
      ),
      rarity: 'rare'
    },
    {
      id: 'week_warrior',
      title: 'Week Warrior',
      description: 'Attended classes for 5 consecutive days',
      emoji: '⚡',
      icon: Zap,
      unlocked: totalDays >= 5,
      rarity: 'epic'
    },
    {
      id: 'attendance_master',
      title: 'Attendance Master',
      description: 'Maintain 90%+ attendance',
      emoji: '👑',
      icon: Crown,
      unlocked: overallAttendance >= 90,
      rarity: 'legendary'
    },
    {
      id: 'bunk_strategist',
      title: 'Bunk Strategist',
      description: 'Used strategic bunking (75-85% attendance)',
      emoji: '🎭',
      icon: Award,
      unlocked: overallAttendance >= 75 && overallAttendance < 85,
      rarity: 'rare'
    },
    {
      id: 'survivor',
      title: 'Semester Survivor',
      description: 'Made it through the semester',
      emoji: '🏆',
      icon: Trophy,
      unlocked: totalDays >= 10,
      rarity: 'epic'
    },
    {
      id: 'social_butterfly',
      title: 'Social Butterfly',
      description: 'Attended classes across all subjects',
      emoji: '🦋',
      icon: Heart,
      unlocked: Object.keys(timetable).length > 0,
      rarity: 'common'
    },
    {
      id: 'consistency_king',
      title: 'Consistency King',
      description: 'Maintain consistent attendance for 2 weeks',
      emoji: '👑',
      icon: Medal,
      unlocked: totalDays >= 14,
      rarity: 'legendary'
    }
  ];

  const getRarityColor = (rarity) => {
    switch (rarity) {
      case 'common': return 'text-gray-600';
      case 'rare': return 'text-blue-600';
      case 'epic': return 'text-purple-600';
      case 'legendary': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  const getRarityBg = (rarity) => {
    switch (rarity) {
      case 'common': return 'bg-gray-100';
      case 'rare': return 'bg-blue-100';
      case 'epic': return 'bg-purple-100';
      case 'legendary': return 'bg-yellow-100';
      default: return 'bg-gray-100';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-yellow-400 to-orange-500 p-6 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Trophy className="w-8 h-8" />
                  <div>
                    <h2 className="text-2xl font-bold">🏆 Achievements</h2>
                    <p className="text-yellow-100">Your journey to greatness!</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Stats Summary */}
            <div className="p-6 bg-gray-50 border-b">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">{totalDays}</div>
                  <div className="text-sm text-gray-600">Days Active</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">{overallAttendance.toFixed(1)}%</div>
                  <div className="text-sm text-gray-600">Attendance</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">{totalPeriods}</div>
                  <div className="text-sm text-gray-600">Total Periods</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-orange-600">
                    {achievements.filter(a => a.unlocked).length}/{achievements.length}
                  </div>
                  <div className="text-sm text-gray-600">Achievements</div>
                </div>
              </div>
            </div>

            {/* Achievements Grid */}
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {achievements.map((achievement) => (
                  <motion.div
                    key={achievement.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: achievements.indexOf(achievement) * 0.1 }}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
                      achievement.unlocked 
                        ? 'border-green-300 bg-green-50 hover:bg-green-100' 
                        : 'border-gray-200 bg-gray-50 opacity-50'
                    }`}
                    onClick={() => achievement.unlocked && setSelectedAchievement(achievement)}
                  >
                    <div className="text-center">
                      <div className="text-4xl mb-2">{achievement.emoji}</div>
                      <h3 className={`font-semibold mb-1 ${getRarityColor(achievement.rarity)}`}>
                        {achievement.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2">{achievement.description}</p>
                      <div className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getRarityBg(achievement.rarity)} ${getRarityColor(achievement.rarity)}`}>
                        {achievement.rarity.toUpperCase()}
                      </div>
                      {achievement.unlocked && (
                        <div className="mt-2 text-green-600 text-sm font-medium">
                          ✓ Unlocked
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Achievement Detail Modal */}
            <AnimatePresence>
              {selectedAchievement && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black bg-opacity-50 z-60 flex items-center justify-center p-4"
                  onClick={() => setSelectedAchievement(null)}
                >
                  <motion.div
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.8 }}
                    className="bg-white rounded-2xl p-6 max-w-md w-full text-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="text-6xl mb-4">{selectedAchievement.emoji}</div>
                    <h3 className="text-xl font-bold mb-2">{selectedAchievement.title}</h3>
                    <p className="text-gray-600 mb-4">{selectedAchievement.description}</p>
                    <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getRarityBg(selectedAchievement.rarity)} ${getRarityColor(selectedAchievement.rarity)}`}>
                      {selectedAchievement.rarity.toUpperCase()}
                    </div>
                    <button
                      onClick={() => setSelectedAchievement(null)}
                      className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
                    >
                      Close
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Achievements;
