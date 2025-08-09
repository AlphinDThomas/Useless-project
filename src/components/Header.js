import React from 'react';
import { motion } from 'framer-motion';
import { Menu, GraduationCap } from 'lucide-react';

const Header = ({ currentStep, totalSteps, onToggleSidebar, onStepClick }) => {
  const steps = [
    { id: 1, title: 'Semester Setup', icon: '📅' },
    { id: 2, title: 'Timetable Setup', icon: '⏰' },
    { id: 3, title: 'Attendance Tracker', icon: '✅' },
    { id: 4, title: 'Analytics', icon: '📊' },
    { id: 5, title: 'Achievements', icon: '🏆' }
  ];

  return (
    <motion.header 
      className="bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 text-white p-6 shadow-lg"
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 100, damping: 15 }}
    >
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between">
        {/* Logo and Title */}
        <motion.div 
          className="flex items-center space-x-3 mb-4 lg:mb-0"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <motion.div
            animate={{ 
              rotate: [0, -10, 10, -10, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              repeatDelay: 3
            }}
          >
            <GraduationCap className="w-8 h-8 text-yellow-300" />
          </motion.div>
          <motion.h1 
            className="text-3xl font-bold gradient-text"
            animate={{ 
              textShadow: [
                "0 0 20px rgba(255,255,255,0.5)",
                "0 0 40px rgba(255,255,255,0.8)",
                "0 0 20px rgba(255,255,255,0.5)"
              ]
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Bunk-O-Meter 🎯
          </motion.h1>
        </motion.div>

        {/* Step Progress */}
        <div className="flex items-center space-x-2 mb-4 lg:mb-0">
          {steps.map((step, index) => (
            <motion.button
              key={step.id}
              onClick={() => onStepClick && onStepClick(step.id)}
              className={`flex items-center justify-center space-x-2 px-3 py-2 rounded-full cursor-pointer transition-all duration-300 ${
                index < currentStep 
                  ? 'bg-green-500 text-white hover:bg-green-600' 
                  : index === currentStep 
                    ? 'bg-yellow-500 text-white hover:bg-yellow-600' 
                    : 'bg-gray-300 text-gray-600 hover:bg-gray-400 hover:text-white'
              }`}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ 
                scale: 1, 
                rotate: 0,
                y: index === currentStep ? [0, -5, 0] : 0
              }}
              transition={{ 
                delay: index * 0.1,
                type: "spring",
                stiffness: 200,
                damping: 15
              }}
              whileHover={{ 
                scale: 1.1,
                rotate: [0, -5, 5, 0]
              }}
              disabled={!onStepClick}
            >
              <span className="text-xl leading-none flex items-center justify-center w-6 h-6">{step.icon}</span>
              <span className="hidden sm:block text-sm font-medium leading-none">{step.title}</span>
            </motion.button>
          ))}
        </div>

        {/* Sidebar Toggle Button */}
        <motion.button
          onClick={onToggleSidebar}
          className="bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-3 transition-all duration-300"
          whileHover={{ 
            scale: 1.1,
            rotate: [0, -10, 10, 0]
          }}
          whileTap={{ scale: 0.9 }}
          animate={{ 
            boxShadow: [
              "0 0 0 0 rgba(255,255,255,0.4)",
              "0 0 0 10px rgba(255,255,255,0)",
              "0 0 0 0 rgba(255,255,255,0)"
            ]
          }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Menu className="w-6 h-6" />
        </motion.button>
      </div>
    </motion.header>
  );
};

export default Header; 