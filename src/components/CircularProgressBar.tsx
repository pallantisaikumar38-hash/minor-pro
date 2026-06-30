import React from 'react';

interface CircularProgressBarProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  colorClass?: string;
  bgColorClass?: string;
}

export default function CircularProgressBar({
  percentage,
  size = 120,
  strokeWidth = 10,
  colorClass = 'stroke-indigo-600 dark:stroke-indigo-400',
  bgColorClass = 'stroke-gray-200 dark:stroke-gray-800',
}: CircularProgressBarProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        {/* Background Circle */}
        <circle
          className={`${bgColorClass} transition-colors duration-300`}
          strokeWidth={strokeWidth}
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        {/* Foreground (Progress) Circle */}
        <circle
          className={`${colorClass} transition-all duration-500 ease-out`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      {/* Center Label */}
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-xl font-bold text-gray-900 dark:text-white transition-colors duration-300">
          {percentage}%
        </span>
        <span className="text-[10px] font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          Progress
        </span>
      </div>
    </div>
  );
}
