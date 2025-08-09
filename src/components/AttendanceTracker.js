import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Check, X, AlertTriangle, Coffee, Zap, Clock, TrendingUp } from 'lucide-react';
import { format, addDays, subDays, isWeekend } from 'date-fns';
import { calculateCurrentAttendance } from '../utils/calculations';

const AttendanceTracker = ({ timetable, attendance, onUpdate, onNext, onPrev, semesterData }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showUnexpectedAbsence, setShowUnexpectedAbsence] = useState(false);
  const [unexpectedReason, setUnexpectedReason] = useState('');

  // Calculate current attendance
  const currentAttendanceData = semesterData ? calculateCurrentAttendance(timetable, attendance, semesterData) : null;

  const getDayName = (date) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
  };

  const getDaySchedule = (date) => {
    const dayName = getDayName(date);
    return timetable[dayName] || [];
  };

  const markAttendance = (periodId, isPresent) => {
    const dateKey = format(selectedDate, 'yyyy-MM-dd');
    const currentAttendance = attendance[dateKey] || {};
    
    onUpdate({
      ...attendance,
      [dateKey]: {
        ...currentAttendance,
        [periodId]: isPresent
      }
    });
  };

  const logUnexpectedAbsence = () => {
    if (unexpectedReason.trim()) {
      const dateKey = format(selectedDate, 'yyyy-MM-dd');
      const currentAttendance = attendance[dateKey] || {};
      
      // Mark all periods as absent for unexpected absence
      const daySchedule = getDaySchedule(selectedDate);
      const updatedAttendance = { ...currentAttendance };
      
      daySchedule.forEach(period => {
        updatedAttendance[period.id] = false;
      });
      
      onUpdate({
        ...attendance,
        [dateKey]: updatedAttendance
      });
      
      setUnexpectedReason('');
      setShowUnexpectedAbsence(false);
    }
  };

  const canProceed = Object.keys(attendance).length > 0;

  const reasons = [
    "Overslept 😴", "Netflix marathon 🎬", "Weather was too nice ☀️", 
    "Forgot it was Monday 🤦‍♂️", "Dog ate my homework 🐕", 
    "Traffic was terrible 🚗", "Emergency coffee run ☕", "Alien abduction 👽"
  ];

  return (
    <motion.div 
      className="max-w-4xl mx-auto p-6"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <motion.div 
        className="text-center mb-8"
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: "spring" }}
      >
        <motion.div 
          className="text-6xl mb-4"
          animate={{ 
            rotate: [0, -15, 15, -15, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
        >
          ✅
        </motion.div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Attendance Tracker</h2>
        <p className="text-gray-600">Mark your presence or embrace your inner bunker! 🎯</p>
      </motion.div>

      {/* Current Attendance Display */}
      {currentAttendanceData && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-2xl p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
              Current Attendance Status
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-1">
                  {currentAttendanceData.currentAttendance}%
                </div>
                <div className="text-sm text-gray-600">Current Attendance</div>
                <div className="text-xs text-gray-500 mt-1">
                  {currentAttendanceData.attendedHours}/{currentAttendanceData.totalHoursTillToday} hours
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-1">
                  {currentAttendanceData.todayClasses.length}
                </div>
                <div className="text-sm text-gray-600">Today's Classes</div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600 mb-1">
                  {currentAttendanceData.bunkingRecommendations.filter(r => r.canBunk).length}
                </div>
                <div className="text-sm text-gray-600">Safe to Bunk</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
              <div
                className={`h-3 rounded-full transition-all duration-1000 ${
                  currentAttendanceData.currentAttendance >= 75 ? 'bg-green-500' : 
                  currentAttendanceData.currentAttendance >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${Math.min(currentAttendanceData.currentAttendance, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>0%</span>
              <span className="text-orange-600 font-medium">75% (Minimum)</span>
              <span>100%</span>
            </div>

            {/* Today's Recommendations */}
            {currentAttendanceData.todayClasses.length > 0 && (
              <div className="mt-4 pt-4 border-t border-blue-200">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Today's Bunking Recommendations:</h4>
                <div className="space-y-2">
                  {currentAttendanceData.bunkingRecommendations.map((rec, index) => (
                    <div key={index} className={`text-sm p-2 rounded-lg ${
                      rec.canBunk ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      <span className="font-medium">{rec.subject}:</span> {rec.message}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Subject-Specific Attendance */}
            {currentAttendanceData.subjectAttendance && Object.keys(currentAttendanceData.subjectAttendance).length > 0 && (
              <div className="mt-4 pt-4 border-t border-blue-200">
                <h4 className="text-sm font-medium text-gray-700 mb-3">📚 Subject Attendance Breakdown</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {Object.entries(currentAttendanceData.subjectAttendance).map(([subject, stats]) => (
                    <div key={subject} className="bg-white/60 p-3 rounded-lg border border-blue-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-800 text-sm">{subject}</span>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          stats.attendance >= 75 ? 'bg-green-100 text-green-800' : 
                          stats.attendance >= 60 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {Math.round(stats.attendance)}%
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-gray-600 mb-2">
                        <span>Attended: {stats.attendedHours}h</span>
                        <span>Total: {stats.totalHours}h</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-1000 ${
                            stats.attendance >= 75 ? 'bg-green-500' : 
                            stats.attendance >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min(100, stats.attendance)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Date Navigation */}
      <motion.div 
        className="flex items-center justify-center space-x-4 mb-8"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <motion.button
          onClick={() => setSelectedDate(subDays(selectedDate, 1))}
          className="p-3 bg-blue-500 hover:bg-blue-600 text-white rounded-full transition-all duration-300"
          whileHover={{ 
            scale: 1.1,
            rotate: [0, -10, 10, 0]
          }}
          whileTap={{ scale: 0.9 }}
        >
          ←
        </motion.button>
        
        <motion.div
          className="text-center"
          whileHover={{ scale: 1.05 }}
        >
          <motion.div
            className="text-2xl font-bold text-gray-800"
            animate={{ 
              color: isWeekend(selectedDate) ? "#EF4444" : "#1F2937",
              scale: isWeekend(selectedDate) ? [1, 1.1, 1] : 1
            }}
            transition={{ duration: 0.5 }}
          >
            {format(selectedDate, 'EEEE, MMMM do')}
          </motion.div>
          <div className="text-gray-500">
            {getDayName(selectedDate)} • {format(selectedDate, 'yyyy')}
          </div>
        </motion.div>
        
        <motion.button
          onClick={() => setSelectedDate(addDays(selectedDate, 1))}
          className="p-3 bg-blue-500 hover:bg-blue-600 text-white rounded-full transition-all duration-300"
          whileHover={{ 
            scale: 1.1,
            rotate: [0, 10, -10, 0]
          }}
          whileTap={{ scale: 0.9 }}
        >
          →
        </motion.button>
      </motion.div>

      {/* Weekend Warning */}
      {isWeekend(selectedDate) && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
          className="bg-gradient-to-r from-yellow-100 to-orange-100 border-2 border-yellow-300 rounded-2xl p-6 text-center mb-6"
        >
          <motion.div
            className="text-5xl mb-4"
            animate={{ 
              rotate: [0, -10, 10, -10, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
          >
            🎉
          </motion.div>
          <h3 className="text-2xl font-bold text-yellow-700 mb-2">Weekend Alert!</h3>
          <p className="text-yellow-600">No classes today! Time to relax and recharge! 🚀</p>
        </motion.div>
      )}

      {/* Daily Schedule */}
      {!isWeekend(selectedDate) && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl shadow-xl p-6 border-2 border-green-100 mb-6"
        >
          <motion.div 
            className="flex items-center justify-between mb-6"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <h3 className="text-2xl font-bold text-gray-800 flex items-center">
              <Clock className="w-6 h-6 mr-3 text-green-500" />
              Today's Schedule
            </h3>
            
            <motion.button
              onClick={() => setShowUnexpectedAbsence(true)}
              className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white px-4 py-2 rounded-full font-semibold transition-all duration-300 flex items-center"
              whileHover={{ 
                scale: 1.1,
                rotate: [0, -5, 5, 0]
              }}
              whileTap={{ scale: 0.9 }}
            >
              <AlertTriangle className="w-5 h-5 mr-2" />
              Unexpected Absence
            </motion.button>
          </motion.div>

          <div className="space-y-4">
            <AnimatePresence>
              {getDaySchedule(selectedDate).map((period, index) => {
                const dateKey = format(selectedDate, 'yyyy-MM-dd');
                const isPresent = attendance[dateKey]?.[period.id];
                const isMarked = attendance[dateKey]?.hasOwnProperty(period.id);
                
                return (
                  <motion.div
                    key={period.id}
                    initial={{ opacity: 0, scale: 0.8, x: -50 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.8, x: 50 }}
                    transition={{ 
                      delay: index * 0.1,
                      type: "spring",
                      stiffness: 200,
                      damping: 15
                    }}
                    whileHover={{ 
                      scale: 1.02,
                      y: -2,
                      boxShadow: "0 10px 25px rgba(0,0,0,0.1)"
                    }}
                    className={`border-2 rounded-xl p-4 transition-all duration-300 ${
                      isMarked 
                        ? isPresent 
                          ? 'bg-green-50 border-green-300' 
                          : 'bg-red-50 border-red-300'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <motion.div
                          className="text-3xl"
                          animate={{ 
                            rotate: [0, -10, 10, -10, 0],
                            scale: [1, 1.1, 1]
                          }}
                          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                        >
                          {index % 3 === 0 ? '📚' : index % 3 === 1 ? '☕' : '⚡'}
                        </motion.div>
                        
                        <div>
                          <h4 className="text-lg font-semibold text-gray-800">{period.subject}</h4>
                          <p className="text-gray-600">{period.hours} hour{period.hours > 1 ? 's' : ''}</p>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <motion.button
                          onClick={() => markAttendance(period.id, true)}
                          className={`p-3 rounded-full transition-all duration-300 ${
                            isMarked && isPresent 
                              ? 'bg-green-500 text-white' 
                              : 'bg-gray-200 hover:bg-green-100 text-gray-600'
                          }`}
                          whileHover={{ 
                            scale: 1.2,
                            rotate: [0, -5, 5, 0]
                          }}
                          whileTap={{ scale: 0.8 }}
                          animate={isMarked && isPresent ? {
                            scale: [1, 1.1, 1],
                            rotate: [0, 5, -5, 0]
                          } : {}}
                          transition={isMarked && isPresent ? { duration: 1, repeat: Infinity } : {}}
                        >
                          <Check className="w-5 h-5" />
                        </motion.button>
                        
                        <motion.button
                          onClick={() => markAttendance(period.id, false)}
                          className={`p-3 rounded-full transition-all duration-300 ${
                            isMarked && !isPresent 
                              ? 'bg-red-500 text-white' 
                              : 'bg-gray-200 hover:bg-red-100 text-gray-600'
                          }`}
                          whileHover={{ 
                            scale: 1.2,
                            rotate: [0, 5, -5, 0]
                          }}
                          whileTap={{ scale: 0.8 }}
                          animate={isMarked && !isPresent ? {
                            scale: [1, 1.1, 1],
                            rotate: [0, -5, 5, 0]
                          } : {}}
                          transition={isMarked && !isPresent ? { duration: 1, repeat: Infinity } : {}}
                        >
                          <X className="w-5 h-5" />
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Empty Schedule */}
          {getDaySchedule(selectedDate).length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, type: "spring" }}
              className="text-center py-12 text-gray-500"
            >
              <motion.div
                className="text-6xl mb-4"
                animate={{ 
                  y: [0, -10, 0],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ duration: 3, repeat: Infinity, repeatDelay: 1 }}
              >
                😴
              </motion.div>
              <h4 className="text-xl font-semibold mb-2">No classes scheduled!</h4>
              <p className="text-gray-400">Enjoy your free day! 🎉</p>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Unexpected Absence Modal */}
      <AnimatePresence>
        {showUnexpectedAbsence && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl"
            >
              <motion.div
                className="text-5xl text-center mb-4"
                animate={{ 
                  rotate: [0, -10, 10, -10, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                🚨
              </motion.div>
              
              <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">
                Unexpected Absence
              </h3>
              
              <p className="text-gray-600 mb-4 text-center">
                What happened today? (Be creative! 😉)
              </p>
              
              <div className="space-y-3 mb-6">
                {reasons.map((reason, index) => (
                  <motion.button
                    key={reason}
                    onClick={() => setUnexpectedReason(reason)}
                    className={`w-full p-3 rounded-lg border-2 transition-all duration-300 ${
                      unexpectedReason === reason
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-700'
                    }`}
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    {reason}
                  </motion.button>
                ))}
              </div>
              
              <div className="flex space-x-3">
                <motion.button
                  onClick={() => setShowUnexpectedAbsence(false)}
                  className="flex-1 px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-semibold transition-all duration-300"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Cancel
                </motion.button>
                
                <motion.button
                  onClick={logUnexpectedAbsence}
                  disabled={!unexpectedReason}
                  className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${
                    unexpectedReason
                      ? 'bg-red-500 hover:bg-red-600 text-white'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                  whileHover={unexpectedReason ? { scale: 1.05 } : {}}
                  whileTap={unexpectedReason ? { scale: 0.95 } : {}}
                >
                  Log Absence
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <motion.div
        className="flex justify-between items-center mt-8"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        <motion.button
          onClick={onPrev}
          className="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-full font-semibold transition-all duration-300"
          whileHover={{ scale: 1.05, x: -5 }}
          whileTap={{ scale: 0.95 }}
        >
          ← Go Back
        </motion.button>
        
        <motion.button
          onClick={onNext}
          disabled={!canProceed}
          className={`px-8 py-3 rounded-full font-semibold text-white transition-all duration-300 ${
            canProceed
              ? 'bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600'
              : 'bg-gray-400 cursor-not-allowed'
          }`}
          whileHover={canProceed ? { 
            scale: 1.05,
            rotate: [0, -3, 3, 0]
          } : {}}
          whileTap={canProceed ? { scale: 0.95 } : {}}
        >
          <Zap className="inline w-5 h-5 mr-2" />
          View Analytics! 📊
        </motion.button>
      </motion.div>

      {/* Fun Stats */}
      <motion.div
        className="mt-8 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        <motion.div
          className="inline-block bg-gradient-to-r from-blue-100 to-purple-100 px-6 py-3 rounded-full border-2 border-blue-200"
          animate={{ 
            rotate: [0, -2, 2, -2, 0],
            scale: [1, 1.02, 1]
          }}
          transition={{ duration: 4, repeat: Infinity, repeatDelay: 2 }}
        >
          <span className="text-blue-600 font-semibold">
            📅 Tracking: {Object.keys(attendance).length} day{Object.keys(attendance).length !== 1 ? 's' : ''}
          </span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default AttendanceTracker; 