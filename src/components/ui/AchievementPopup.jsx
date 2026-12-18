import React from 'react';
import { useAchievements, ACHIEVEMENTS } from '../../context/AchievementsContext';
import '../../styles/AchievementPopup.scss';

const AchievementPopup = () => {
    const { activePopup } = useAchievements();

    if (!activePopup || activePopup.id === 'corridor_enter') return null;

    const data = ACHIEVEMENTS[activePopup.id];
    if (!data) return null;

    const isCompleted = activePopup.status === 'completed';
    const isHiding = activePopup.status === 'hiding';

    return (
        <div
            className={`achievement-popup ${isCompleted ? 'completed' : ''} ${isHiding ? 'hiding' : ''}`}
        >
            {/* SVG Border Overlay */}
            <svg
                className="popup-border"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
            >
                <path
                    d="M 2 0 L 94 0 L 100 18 L 100 100 L 6 100 L 0 82 L 0 0 Z"
                    fill="none"
                    stroke="#059669"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                />
            </svg>
            <div className="popup-content">
                <div className={`checkbox ${isCompleted ? 'checked' : ''}`}>
                    {isCompleted && (
                        <svg viewBox="0 0 24 24" className="checkmark">
                            <path d="M5 13l4 4L19 7" fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    )}
                </div>
                <div className="text-content">
                    <span className="title">[ {data.title} ]</span>
                    <span className="description">{data.label}</span>
                </div>
            </div>
        </div>
    );
};

export default AchievementPopup;
