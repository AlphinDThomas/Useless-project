import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Clock, BookOpen, Coffee, Zap } from 'lucide-react';

const TimetableSetup = ({ timetable, setTimetable, onNext }) => {
  const [localTimetable, setLocalTimetable] = useState(timetable || {});
  const [selectedDay, setSelectedDay] = useState('Monday');

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science',
    'English', 'History', 'Geography', 'Economics', 'Psychology',
    'Philosophy', 'Art', 'Music', 'Physical Education', 'Literature'
  ];

  const addPeriod = (day) => {
    const newPeriod = {
      id: `${day}-${Date.now()}`,
      subject: '',
      hours: 1
    };

    setLocalTimetable(prev => ({
      ...prev,
      [day]: [...(prev[day] || []), newPeriod]
    }));
  };

  const removePeriod = (day, periodId) => {
    setLocalTimetable(prev => ({
      ...prev,
      [day]: prev[day].filter(period => period.id !== periodId)
    }));
  };

  const updatePeriod = (day, periodId, field, value) => {
    setLocalTimetable(prev => ({
      ...prev,
      [day]: prev[day].map(period => 
        period.id === periodId ? { ...period, [field]: value } : period
      )
    }));
  };

  const handleNext = () => {
    setTimetable(localTimetable);
    onNext();
  };

  const canProceed = Object.values(localTimetable).some(day => day && day.length > 0);

  return (
    <motion.div 
      className="max-w-6xl mx-auto p-6"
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
          ⏰
        </motion.div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Timetable Setup</h2>
        <p className="text-gray-600">Plan your week like a boss! 🎯</p>
      </motion.div>

      {/* Day Selection */}
      <motion.div 
        className="flex flex-wrap justify-center gap-3 mb-8"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {days.map((day, index) => (
          <motion.button
            key={day}
            onClick={() => setSelectedDay(day)}
            className={`px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
              selectedDay === day
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ 
              scale: 1, 
              rotate: 0,
              y: selectedDay === day ? [0, -5, 0] : 0
            }}
            transition={{ 
              delay: index * 0.1,
              type: "spring",
              stiffness: 200,
              damping: 15
            }}
            whileHover={{ 
              scale: 1.05,
              rotate: [0, -3, 3, 0]
            }}
            whileTap={{ scale: 0.95 }}
          >
            {day}
          </motion.button>
        ))}
      </motion.div>

      {/* Timetable for Selected Day */}
      <motion.div
        key={selectedDay}
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -50 }}
        transition={{ type: "spring", stiffness: 100 }}
        className="bg-white rounded-2xl shadow-xl p-6 border-2 border-blue-100"
      >
        <motion.div 
          className="flex items-center justify-between mb-6"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="text-2xl font-bold text-gray-800 flex items-center">
            <Clock className="w-6 h-6 mr-3 text-blue-500" />
            {selectedDay}'s Schedule
          </h3>
          
          <motion.button
            onClick={() => addPeriod(selectedDay)}
            className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white px-4 py-2 rounded-full font-semibold transition-all duration-300 flex items-center"
            whileHover={{ 
              scale: 1.1,
              rotate: [0, -5, 5, 0]
            }}
            whileTap={{ scale: 0.9 }}
            animate={{ 
              boxShadow: [
                "0 0 0 0 rgba(34, 197, 94, 0.4)",
                "0 0 0 10px rgba(34, 197, 94, 0)",
                "0 0 0 0 rgba(34, 197, 94, 0)"
              ]
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Period
          </motion.button>
        </motion.div>

        {/* Periods List */}
        <div className="space-y-4">
          <AnimatePresence>
            {(localTimetable[selectedDay] || []).map((period, index) => (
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
                className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200 rounded-xl p-4 hover:shadow-lg transition-all duration-300"
              >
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
                  
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <BookOpen className="inline w-4 h-4 mr-2 text-blue-500" />
                        Subject
                      </label>
                      <select
                        value={period.subject}
                        onChange={(e) => updatePeriod(selectedDay, period.id, 'subject', e.target.value)}
                        className="w-full px-3 py-2 border-2 border-blue-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300"
                      >
                        <option value="">Select a subject</option>
                        {subjects.map(subject => (
                          <option key={subject} value={subject}>{subject}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Clock className="inline w-4 h-4 mr-2 text-green-500" />
                        Hours
                      </label>
                      <select
                        value={period.hours}
                        onChange={(e) => updatePeriod(selectedDay, period.id, 'hours', parseInt(e.target.value))}
                        className="w-full px-3 py-2 border-2 border-green-200 rounded-lg focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-300"
                      >
                        {[1, 2, 3, 4].map(hour => (
                          <option key={hour} value={hour}>{hour} hour{hour > 1 ? 's' : ''}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <motion.button
                    onClick={() => removePeriod(selectedDay, period.id)}
                    className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-all duration-300"
                    whileHover={{ 
                      scale: 1.2,
                      rotate: [0, -10, 10, -10, 0]
                    }}
                    whileTap={{ scale: 0.8 }}
                  >
                    <X className="w-5 h-5" />
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Empty State */}
        {(!localTimetable[selectedDay] || localTimetable[selectedDay].length === 0) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, type: "spring" }}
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
            <h4 className="text-xl font-semibold mb-2">No classes scheduled yet!</h4>
            <p className="text-gray-400">Add some periods to get started with your {selectedDay} schedule.</p>
          </motion.div>
        )}
      </motion.div>

      {/* Navigation */}
      <motion.div
        className="flex justify-between items-center mt-8"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <motion.button
          onClick={() => window.history.back()}
          className="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-full font-semibold transition-all duration-300"
          whileHover={{ scale: 1.05, x: -5 }}
          whileTap={{ scale: 0.95 }}
        >
          ← Go Back
        </motion.button>
        
        <motion.button
          onClick={handleNext}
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
          Continue to Attendance Tracker! 🎯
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
          className="inline-block bg-gradient-to-r from-yellow-100 to-orange-100 px-6 py-3 rounded-full border-2 border-yellow-200"
          animate={{ 
            rotate: [0, -2, 2, -2, 0],
            scale: [1, 1.02, 1]
          }}
          transition={{ duration: 4, repeat: Infinity, repeatDelay: 2 }}
        >
          <span className="text-yellow-600 font-semibold">
            💡 Total Periods: {Object.values(localTimetable).reduce((sum, day) => sum + (day?.length || 0), 0)}
          </span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default TimetableSetup; 