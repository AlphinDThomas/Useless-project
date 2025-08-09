import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Target, AlertTriangle, Calendar, Trophy, Share2, Download, Clock } from 'lucide-react';
import { calculateAttendance, calculateCurrentAttendance, getLifeOutcome, getCrushCorrelationScore, convertToFunUnits } from '../utils/calculations';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Analytics = ({ timetable, attendance, semesterData, onNext, onPrev }) => {
  // Add console logging to debug
  console.log('Analytics props:', { timetable, attendance, semesterData });
  
  if (!timetable || !attendance || !semesterData) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-600">Please complete the previous steps first.</p>
        <div className="mt-4 text-sm text-gray-500">
          <p>Timetable: {timetable ? 'Loaded' : 'Missing'}</p>
          <p>Attendance: {attendance ? 'Loaded' : 'Missing'}</p>
          <p>Semester Data: {semesterData ? 'Loaded' : 'Missing'}</p>
        </div>
      </div>
    );
  }

  // Add error handling for calculations
  let stats, lifeOutcome, crushScore, currentStats;
  try {
    stats = calculateAttendance(timetable, attendance, semesterData.totalWeeks);
    currentStats = calculateCurrentAttendance(timetable, attendance, semesterData);
    lifeOutcome = getLifeOutcome(stats.overallAttendance);
    crushScore = getCrushCorrelationScore(stats.overallAttendance);
    console.log('Calculated stats:', stats);
    console.log('Current stats:', currentStats);
  } catch (error) {
    console.error('Error calculating attendance stats:', error);
    return (
      <div className="text-center p-8">
        <p className="text-red-600">Error calculating attendance statistics.</p>
        <p className="text-sm text-gray-500 mt-2">{error.message}</p>
      </div>
    );
  }

  // Prepare chart data with error handling
  let subjectChartData, attendanceTrendData, bunkDistributionData;
  
  try {
    subjectChartData = {
      labels: Object.keys(stats.subjectStats || {}),
      datasets: [
        {
          label: 'Attendance %',
          data: Object.values(stats.subjectStats || {}).map(s => s.attendance || 0),
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 2,
          borderRadius: 8,
        }
      ]
    };

    attendanceTrendData = {
      labels: Object.keys(attendance || {}).slice(-7).map(date => {
        const d = new Date(date);
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }),
      datasets: [
        {
          label: 'Daily Attendance',
          data: Object.keys(attendance || {}).slice(-7).map(date => {
            const dayAttendance = attendance[date];
            if (!dayAttendance) return 0;
            const totalPeriods = Object.keys(dayAttendance).length;
            const presentPeriods = Object.values(dayAttendance).filter(present => present).length;
            return totalPeriods > 0 ? (presentPeriods / totalPeriods) * 100 : 0;
          }),
          borderColor: 'rgba(236, 72, 153, 1)',
          backgroundColor: 'rgba(236, 72, 153, 0.1)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: 'rgba(236, 72, 153, 1)',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 6,
        }
      ]
    };

    bunkDistributionData = {
      labels: ['Present', 'Bunked'],
      datasets: [
        {
          data: [
            Object.values(stats.subjectStats || {}).reduce((sum, s) => sum + (s.attendedPeriods || 0), 0),
            stats.totalBunksUsed || 0
          ],
          backgroundColor: [
            'rgba(34, 197, 94, 0.8)',
            'rgba(239, 68, 68, 0.8)'
          ],
          borderColor: [
            'rgba(34, 197, 94, 1)',
            'rgba(239, 68, 68, 1)'
          ],
          borderWidth: 3,
          hoverOffset: 4,
        }
      ]
    };
  } catch (error) {
    console.error('Error preparing chart data:', error);
    return (
      <div className="text-center p-8">
        <p className="text-red-600">Error preparing chart data.</p>
        <p className="text-sm text-gray-500 mt-2">{error.message}</p>
      </div>
    );
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: {
            size: 12,
            weight: 'bold'
          },
          padding: 20
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          callback: function(value) {
            return value + '%';
          }
        }
      }
    }
  };

  const shareResults = () => {
    const text = `🎯 My Bunk-O-Meter Results:\n📊 Overall Attendance: ${stats.overallAttendance.toFixed(1)}%\n🚫 Total Bunks Used: ${stats.totalBunksUsed}\n💔 Crush Correlation: ${crushScore.score}%\n🎭 Life Outcome: ${lifeOutcome}\n\nCheck out Bunk-O-Meter! 🚀`;
    
    if (navigator.share) {
      navigator.share({
        title: 'My Bunk-O-Meter Results',
        text: text
      });
    } else {
      navigator.clipboard.writeText(text);
      alert('Results copied to clipboard! 📋');
    }
  };

  const getAchievementBadge = () => {
    if (stats.overallAttendance >= 90) return { emoji: '🏆', text: 'Perfect Student', color: 'text-yellow-600' };
    if (stats.overallAttendance >= 80) return { emoji: '🥇', text: 'Gold Star', color: 'text-yellow-600' };
    if (stats.overallAttendance >= 70) return { emoji: '🥈', text: 'Silver Liner', color: 'text-gray-600' };
    if (stats.overallAttendance >= 60) return { emoji: '🥉', text: 'Bronze Bunker', color: 'text-orange-600' };
    return { emoji: '🎭', text: 'Master Bunker', color: 'text-red-600' };
  };

  const achievement = getAchievementBadge();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto p-6"
    >
      <div className="text-center mb-8">
        <motion.div
          className="text-6xl mb-4"
          animate={{ 
            rotate: [0, -10, 10, -10, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
        >
          📊
        </motion.div>
        <h2 className="text-4xl font-bold text-gray-800 mb-2">
          Your Bunk Analytics Dashboard
        </h2>
        <p className="text-gray-600 text-lg">
          The numbers that will make your parents cry (or be proud!)
        </p>
      </div>

      {/* Achievement Badge */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, type: "spring" }}
        className="text-center mb-8"
      >
        <div className="inline-block bg-gradient-to-r from-yellow-100 to-orange-100 px-8 py-4 rounded-2xl border-2 border-yellow-300">
          <div className="text-4xl mb-2">{achievement.emoji}</div>
          <div className={`text-xl font-bold ${achievement.color}`}>{achievement.text}</div>
          <div className="text-sm text-gray-600">Attendance: {stats.overallAttendance.toFixed(1)}%</div>
        </div>
      </motion.div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6 text-center hover:scale-105 transition-transform duration-300"
        >
          <div className="text-4xl mb-3">🎯</div>
          <h3 className="text-lg font-semibold mb-2">Overall Attendance</h3>
          <div className="text-4xl font-bold text-blue-600 mb-2">
            {stats.overallAttendance.toFixed(1)}%
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
            <div
              className={`h-2 rounded-full transition-all duration-1000 ${
                stats.overallAttendance >= 75 ? 'bg-green-500' : 'bg-red-500'
              }`}
              style={{ width: `${Math.min(stats.overallAttendance, 100)}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600">
            {convertToFunUnits(stats.overallAttendance, 'attendance')}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6 text-center hover:scale-105 transition-transform duration-300"
        >
          <div className="text-4xl mb-3">🚫</div>
          <h3 className="text-lg font-semibold mb-2">Total Bunks Used</h3>
          <div className="text-4xl font-bold text-red-600 mb-2">
            {stats.totalBunksUsed}
          </div>
          <p className="text-sm text-gray-600">
            {convertToFunUnits(stats.totalBunksUsed, 'bunks')}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6 text-center hover:scale-105 transition-transform duration-300"
        >
          <div className="text-4xl mb-3">💔</div>
          <h3 className="text-lg font-semibold mb-2">Crush Correlation</h3>
          <div className="text-4xl font-bold text-pink-600 mb-2">
            {crushScore.score}%
          </div>
          <p className="text-sm text-gray-600">
            {crushScore.message}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6 text-center hover:scale-105 transition-transform duration-300"
        >
          <div className="text-4xl mb-3">🎭</div>
          <h3 className="text-lg font-semibold mb-2">Life Outcome</h3>
          <div className="text-lg font-bold text-purple-600 mb-2">
            {lifeOutcome.split(' ').slice(0, 3).join(' ')}...
          </div>
          <p className="text-sm text-gray-600">
            Based on your attendance
          </p>
        </motion.div>
      </div>

      {/* Current Attendance Stats */}
      {currentStats && currentStats.todayClasses.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-8"
        >
          <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center justify-center">
            <Clock className="w-6 h-6 mr-2 text-blue-600" />
            Current Attendance (Up to Today)
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 }}
              className="glass-card p-6 text-center hover:scale-105 transition-transform duration-300"
            >
              <div className="text-4xl mb-3">📅</div>
              <h3 className="text-lg font-semibold mb-2">Current Attendance</h3>
              <div className="text-4xl font-bold text-green-600 mb-2">
                {currentStats.currentAttendance}%
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                <div
                  className={`h-2 rounded-full transition-all duration-1000 ${
                    currentStats.currentAttendance >= 75 ? 'bg-green-500' : 
                    currentStats.currentAttendance >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${Math.min(currentStats.currentAttendance, 100)}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600">
                {currentStats.attendedHours}/{currentStats.totalHoursTillToday} hours
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7 }}
              className="glass-card p-6 text-center hover:scale-105 transition-transform duration-300"
            >
              <div className="text-4xl mb-3">📚</div>
              <h3 className="text-lg font-semibold mb-2">Today's Classes</h3>
              <div className="text-4xl font-bold text-blue-600 mb-2">
                {currentStats.todayClasses.length}
              </div>
              <p className="text-sm text-gray-600">
                Classes scheduled today
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8 }}
              className="glass-card p-6 text-center hover:scale-105 transition-transform duration-300"
            >
              <div className="text-4xl mb-3">🎯</div>
              <h3 className="text-lg font-semibold mb-2">Bunking Status</h3>
              <div className="text-4xl font-bold text-purple-600 mb-2">
                {currentStats.bunkingRecommendations.filter(r => r.canBunk).length}
              </div>
              <p className="text-sm text-gray-600">
                Classes safe to bunk today
              </p>
            </motion.div>
          </div>

          {/* Today's Class Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="mt-6"
          >
            <h4 className="text-lg font-semibold text-gray-700 mb-3">Today's Schedule & Recommendations</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {currentStats.bunkingRecommendations.map((rec, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1 + index * 0.1 }}
                  className={`glass-card p-4 border-l-4 ${
                    rec.canBunk ? 'border-l-green-500' : 'border-l-red-500'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="font-semibold text-gray-800">{rec.subject}</h5>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      rec.canBunk ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {rec.canBunk ? 'Safe to Bunk' : 'Attend Required'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{rec.message}</p>
                  <p className="text-xs text-gray-500">
                    New attendance: {rec.newAttendance}%
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Subject-Specific Attendance */}
          {currentStats.subjectAttendance && Object.keys(currentStats.subjectAttendance).length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 }}
              className="mt-6"
            >
              <h4 className="text-lg font-semibold text-gray-700 mb-3">📚 Subject Attendance Breakdown</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(currentStats.subjectAttendance).map(([subject, stats], index) => (
                  <motion.div
                    key={subject}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.2 + index * 0.1 }}
                    className="glass-card p-4 border-l-4 border-l-blue-500"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-semibold text-gray-800">{subject}</h5>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        stats.attendance >= 75 ? 'bg-green-100 text-green-800' : 
                        stats.attendance >= 60 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {Math.round(stats.attendance)}%
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Attended:</span>
                        <span className="font-medium text-gray-800">{stats.attendedHours}h</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Total:</span>
                        <span className="font-medium text-gray-800">{stats.totalHours}h</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-1000 ${
                            stats.attendance >= 75 ? 'bg-green-500' : 
                            stats.attendance >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min(100, stats.attendance)}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>0%</span>
                        <span>75%</span>
                        <span>100%</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Subject-wise Attendance */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6"
        >
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-500" />
            Subject-wise Attendance
          </h3>
          <div className="h-80">
            <Bar data={subjectChartData} options={chartOptions} />
          </div>
        </motion.div>

        {/* Attendance Trend */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card p-6"
        >
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-pink-500" />
            Weekly Attendance Trend
          </h3>
          <div className="h-80">
            <Line data={attendanceTrendData} options={chartOptions} />
          </div>
        </motion.div>
      </div>

      {/* Bunk Distribution Chart */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="glass-card p-6 mb-8"
      >
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-green-500" />
          Present vs Bunked Distribution
        </h3>
        <div className="flex items-center justify-center">
          <div className="w-80 h-80">
            <Doughnut 
              data={bunkDistributionData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: {
                      font: { size: 14, weight: 'bold' },
                      padding: 20
                    }
                  }
                }
              }} 
            />
          </div>
        </div>
      </motion.div>

      {/* Subject-wise Analysis */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="glass-card p-6 mb-8"
      >
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Detailed Subject Analysis
        </h3>
        
        <div className="space-y-4">
          {Object.entries(stats.subjectStats).map(([subject, data], index) => (
            <motion.div
              key={subject}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="border-2 border-gray-100 rounded-xl p-4 hover:border-blue-200 transition-colors duration-300"
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-lg">{subject}</h4>
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-600">
                    {data.attendance.toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-600">
                    {data.attendedPeriods}/{data.totalPeriods} periods
                  </div>
                </div>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-3 mb-3">
                <div
                  className={`h-3 rounded-full transition-all duration-1000 ${
                    data.attendance >= 75 ? 'bg-green-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${data.attendance}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-red-600 font-medium">
                  🚫 Bunks used: {data.bunksUsed}
                </span>
                <span className="text-green-600 font-medium">
                  ✅ Remaining: {data.remainingBunks}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8"
      >
        <motion.button
          onClick={shareResults}
          className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 flex items-center gap-2"
          whileHover={{ scale: 1.05, rotate: [0, -2, 2, 0] }}
          whileTap={{ scale: 0.95 }}
        >
          <Share2 className="w-5 h-5" />
          Share Results
        </motion.button>
        
        <motion.button
          onClick={() => window.print()}
          className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 flex items-center gap-2"
          whileHover={{ scale: 1.05, rotate: [0, 2, -2, 0] }}
          whileTap={{ scale: 0.95 }}
        >
          <Download className="w-5 h-5" />
          Print Report
        </motion.button>
      </motion.div>

      {/* Navigation */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.0 }}
        className="flex justify-between items-center"
      >
        <motion.button
          onClick={onPrev}
          className="px-8 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-full font-semibold transition-all duration-300 flex items-center gap-2"
          whileHover={{ scale: 1.05, x: -5 }}
          whileTap={{ scale: 0.95 }}
        >
          ← Go Back
        </motion.button>
        
        <motion.button
          onClick={onNext}
          className="px-8 py-3 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white rounded-full font-semibold transition-all duration-300 flex items-center gap-2"
          whileHover={{ scale: 1.05, rotate: [0, -3, 3, 0] }}
          whileTap={{ scale: 0.95 }}
        >
          <Trophy className="w-5 h-5" />
          View Achievements! 🏆
        </motion.button>
      </motion.div>
    </motion.div>
  );
};

export default Analytics; 