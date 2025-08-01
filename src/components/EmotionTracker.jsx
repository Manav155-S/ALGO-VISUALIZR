import { useState, useEffect } from "react";

export default function EmotionTracker({ operations, isRunning }) {
  const [opsPerSecond, setOpsPerSecond] = useState(0);
  const [mood, setMood] = useState('calm');

  useEffect(() => {
    if (!isRunning) {
      setOpsPerSecond(0);
      setMood('calm');
      return;
    }

    const interval = setInterval(() => {
      const currentOps = operations.current || 0;
      setOpsPerSecond(currentOps);
      
      // Reset operations counter for next second
      if (operations.current !== undefined) {
        operations.current = 0;
      }

      // Determine mood based on operations per second
      if (currentOps >= 60) {
        setMood('stressed');
      } else if (currentOps >= 30) {
        setMood('working');
      } else {
        setMood('calm');
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, operations]);

  const getMoodData = () => {
    switch (mood) {
      case 'stressed':
        return {
          emoji: '🔴',
          label: 'Stressed',
          color: 'bg-red-500',
          textColor: 'text-red-700',
          description: 'Algorithm is overloaded!'
        };
      case 'working':
        return {
          emoji: '🟡',
          label: 'Working',
          color: 'bg-yellow-500',
          textColor: 'text-yellow-700',
          description: 'Algorithm is busy processing'
        };
      default:
        return {
          emoji: '🟢',
          label: 'Calm',
          color: 'bg-green-500',
          textColor: 'text-green-700',
          description: 'Algorithm is relaxed'
        };
    }
  };

  const moodData = getMoodData();
  const intensity = Math.min((opsPerSecond / 100) * 100, 100);

  return (
    <div className="bg-white rounded-lg p-4 shadow-md border">
      <h3 className="text-lg font-semibold text-gray-800 mb-3 text-center">
        Algorithm Mood Tracker
      </h3>
      
      <div className="text-center mb-3">
        <div className="text-4xl mb-2">{moodData.emoji}</div>
        <div className={`font-bold text-lg ${moodData.textColor}`}>
          {moodData.label}
        </div>
        <div className="text-sm text-gray-600 mb-2">
          {moodData.description}
        </div>
      </div>

      <div className="mb-3">
        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>Stress Level</span>
          <span>{opsPerSecond} ops/s</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`${moodData.color} h-3 rounded-full transition-all duration-500 ease-out`}
            style={{ width: `${intensity}%` }}
          ></div>
        </div>
      </div>

      <div className="text-xs text-gray-500 space-y-1">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-green-500 rounded-full"></span>
          <span>Calm: 0-30 ops/s</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
          <span>Working: 30-60 ops/s</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-red-500 rounded-full"></span>
          <span>Stressed: 60+ ops/s</span>
        </div>
      </div>
    </div>
  );
}