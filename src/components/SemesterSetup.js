import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Calculator, PartyPopper, Coffee } from 'lucide-react';
import { calculateWeeks } from '../utils/calculations';

const SemesterSetup = ({ semesterData, setSemesterData, onNext }) => {
  const [startDate, setStartDate] = useState(semesterData?.startDate || '');
  const [endDate, setEndDate] = useState(semesterData?.endDate || '');
  const [isCalculating, setIsCalculating] = useState(false);

  const handleCalculate = () => {
    if (!startDate || !endDate) return;
    
    setIsCalculating(true);
    
    // Simulate calculation delay for dramatic effect
    setTimeout(() => {
      const totalWeeks = calculateWeeks(startDate, endDate);
      const totalDays = totalWeeks * 5; // Monday to Friday
      
      setSemesterData({
        startDate,
        endDate,
        totalWeeks,
        totalDays
      });
      
      setIsCalculating(false);
    }, 1500);
  };

  const canCalculate = startDate && endDate && new Date(startDate) < new Date(endDate);

  return (
    <motion.div 
      className="max-w-2xl mx-auto p-6"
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
            rotate: [0, -10, 10, -10, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
        >
          📅
        </motion.div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Semester Setup</h2>
        <p className="text-gray-600">Let's plan your academic adventure! 🚀</p>
      </motion.div>

      <div className="space-y-6">
        {/* Start Date Input */}
        <motion.div
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3, type: "spring" }}
          whileHover={{ scale: 1.02, x: 5 }}
        >
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="inline w-4 h-4 mr-2 text-blue-500" />
            Semester Start Date
          </label>
          <motion.input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-4 py-3 border-2 border-blue-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300"
            whileFocus={{ scale: 1.02, borderColor: "#3B82F6" }}
          />
        </motion.div>

        {/* End Date Input */}
        <motion.div
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4, type: "spring" }}
          whileHover={{ scale: 1.02, x: -5 }}
        >
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="inline w-4 h-4 mr-2 text-red-500" />
            Semester End Date
          </label>
          <motion.input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-4 py-3 border-2 border-red-200 rounded-lg focus:border-red-500 focus:ring-2 focus:ring-red-200 transition-all duration-300"
            whileFocus={{ scale: 1.02, borderColor: "#EF4444" }}
          />
        </motion.div>

        {/* Calculate Button */}
        <motion.div
          className="text-center"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <motion.button
            onClick={handleCalculate}
            disabled={!canCalculate || isCalculating}
            className={`px-8 py-4 rounded-full text-lg font-semibold text-white transition-all duration-300 ${
              canCalculate 
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700' 
                : 'bg-gray-400 cursor-not-allowed'
            }`}
            whileHover={canCalculate ? { 
              scale: 1.05,
              rotate: [0, -2, 2, -2, 0]
            } : {}}
            whileTap={canCalculate ? { scale: 0.95 } : {}}
            animate={isCalculating ? {
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0]
            } : {}}
            transition={isCalculating ? { duration: 0.5, repeat: Infinity } : {}}
          >
            {isCalculating ? (
              <motion.div className="flex items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <Calculator className="w-6 h-6 mr-2" />
                </motion.div>
                Calculating...
              </motion.div>
            ) : (
              <div className="flex items-center justify-center">
                <Calculator className="w-6 h-6 mr-2" />
                Calculate Weeks
              </div>
            )}
          </motion.button>
        </motion.div>

        {/* Results Display */}
        <AnimatePresence>
          {semesterData?.totalWeeks && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="bg-gradient-to-br from-green-50 to-blue-50 border-2 border-green-200 rounded-2xl p-6 text-center"
            >
              <motion.div
                className="text-5xl mb-4"
                animate={{ 
                  y: [0, -10, 0],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
              >
                🎉
              </motion.div>
              
              <h3 className="text-2xl font-bold text-green-700 mb-4">
                Semester Plan Ready! 🚀
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <motion.div
                  className="bg-white rounded-xl p-4 shadow-lg"
                  whileHover={{ scale: 1.05, y: -5 }}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  <div className="text-3xl mb-2">📚</div>
                  <div className="text-2xl font-bold text-blue-600">{semesterData.totalWeeks}</div>
                  <div className="text-gray-600">Working Weeks</div>
                </motion.div>
                
                <motion.div
                  className="bg-white rounded-xl p-4 shadow-lg"
                  whileHover={{ scale: 1.05, y: -5 }}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.7 }}
                >
                  <div className="text-3xl mb-2">☕</div>
                  <div className="text-2xl font-bold text-purple-600">{semesterData.totalDays}</div>
                  <div className="text-gray-600">Coffee Days</div>
                </motion.div>
              </div>

              <motion.div
                className="mt-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
              >
                <motion.button
                  onClick={onNext}
                  className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white px-8 py-3 rounded-full font-semibold transition-all duration-300"
                  whileHover={{ 
                    scale: 1.05,
                    rotate: [0, -3, 3, 0]
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  <PartyPopper className="inline w-5 h-5 mr-2" />
                  Let's Set Up Timetable! 🎯
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Fun Facts */}
        <motion.div
          className="text-center text-gray-500 text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <motion.div
            animate={{ 
              rotate: [0, -5, 5, 0],
              scale: [1, 1.05, 1]
            }}
            transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
            className="inline-block"
          >
            💡 Pro tip: More weeks = More bunks allowed! 😉
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default SemesterSetup; 