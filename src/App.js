import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './components/Header';
import SemesterSetup from './components/SemesterSetup';
import TimetableSetup from './components/TimetableSetup';
import AttendanceTracker from './components/AttendanceTracker';
import Analytics from './components/Analytics';
import AchievementsStep from './components/AchievementsStep';
import FunSidebar from './components/FunSidebar';
import { useLocalStorage } from './hooks/useLocalStorage';
import { calculateWeeks, calculateAttendance, calculateCurrentAttendance } from './utils/calculations';

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [semesterData, setSemesterData] = useLocalStorage('semesterData', null);
  const [timetable, setTimetable] = useLocalStorage('timetable', []);
  const [attendance, setAttendance] = useLocalStorage('attendance', {});
  const [showSidebar, setShowSidebar] = useState(false);

  const totalWeeks = semesterData ? calculateWeeks(semesterData.startDate, semesterData.endDate) : 0;
  
  // Update semesterData with totalWeeks if it doesn't exist
  useEffect(() => {
    if (semesterData && !semesterData.totalWeeks) {
      setSemesterData(prev => ({
        ...prev,
        totalWeeks
      }));
    }
  }, [semesterData, totalWeeks, setSemesterData]);
  
  // Only calculate attendance stats if we have the required data
  const attendanceStats = (timetable && Object.keys(timetable).length > 0 && totalWeeks > 0) 
    ? calculateAttendance(timetable, attendance, totalWeeks)
    : null;

  // Calculate current attendance data for the sidebar
  const currentAttendanceData = (timetable && Object.keys(timetable).length > 0 && semesterData) 
    ? calculateCurrentAttendance(timetable, attendance, semesterData)
    : null;

  const canProceed = (step) => {
    // Allow navigation to any step - data validation will be handled within each component
    return true;
  };

  const nextStep = () => {
    if (currentStep < 5 && canProceed(currentStep + 1)) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (stepNumber) => {
    if (stepNumber >= 1 && stepNumber <= 5) {
      setCurrentStep(stepNumber);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500">
      <div className="relative">
        {/* Floating Elements */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <motion.div
            className="absolute top-20 left-10 w-20 h-20 bg-yellow-400/20 rounded-full"
            animate={{ float: [0, -20, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          />
          <motion.div
            className="absolute top-40 right-20 w-16 h-16 bg-pink-400/20 rounded-full"
            animate={{ float: [0, -15, 0] }}
            transition={{ duration: 4, repeat: Infinity, delay: 1 }}
          />
          <motion.div
            className="absolute bottom-40 left-20 w-12 h-12 bg-blue-400/20 rounded-full"
            animate={{ float: [0, -10, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, delay: 2 }}
          />
        </div>

        <div className="relative z-10">
          <Header 
            currentStep={currentStep} 
            totalSteps={5}
            onToggleSidebar={() => setShowSidebar(!showSidebar)}
            onStepClick={goToStep}
          />

          <main className="container mx-auto px-4 py-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="max-w-4xl mx-auto"
              >
                {currentStep === 1 && (
                  <SemesterSetup
                    semesterData={semesterData}
                    setSemesterData={setSemesterData}
                    onNext={nextStep}
                  />
                )}
                {currentStep === 2 && (
                  <TimetableSetup
                    timetable={timetable}
                    setTimetable={setTimetable}
                    onNext={nextStep}
                  />
                )}
                {currentStep === 3 && (
                  <AttendanceTracker
                    timetable={timetable}
                    attendance={attendance}
                    onUpdate={setAttendance}
                    onNext={nextStep}
                    onPrev={prevStep}
                    semesterData={semesterData}
                  />
                )}
                {currentStep === 4 && (
                  <Analytics
                    timetable={timetable}
                    attendance={attendance}
                    semesterData={semesterData}
                    onNext={nextStep}
                    onPrev={prevStep}
                  />
                )}
                {currentStep === 5 && (
                  <AchievementsStep
                    attendance={attendance}
                    timetable={timetable}
                    semesterData={semesterData}
                    onPrev={prevStep}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* Fun Sidebar */}
        <AnimatePresence>
          {showSidebar && (
            <FunSidebar
              isOpen={showSidebar}
              onClose={() => setShowSidebar(false)}
              attendance={attendance}
              timetable={timetable}
              semesterData={semesterData}
              currentAttendanceData={currentAttendanceData}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default App; 