import React from "react";

import "./Timerstyles.css";

const TimerComponent = ({ remainingSeconds = 5400, totalSeconds = 5400 }) => {
    const percentage = totalSeconds > 0 ? Math.max(0, (remainingSeconds / totalSeconds) * 100) : 0;
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    return (
        <div className="quiz-progress-bar-wrap">
            <div className="quiz-progress-bar">
                <div className="quiz-progress-bar-fill" style={{ width: `${percentage}%` }} />
            </div>
            <span className="quiz-progress-time">{minutes}:{String(seconds).padStart(2, '0')}</span>
        </div>
    );
};

export default TimerComponent;