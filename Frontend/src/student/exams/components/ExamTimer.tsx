
import { useEffect, useRef, useState } from "react";
import "./ExamTimer.css";

interface ExamTimerProps {
    durationMinutes: number;
    onTimeUp?: () => void;
}

function ExamTimer({
    durationMinutes,
    onTimeUp
}: ExamTimerProps) {

    const [remainingSeconds, setRemainingSeconds] = useState(() =>
        Math.max(0, Math.floor(durationMinutes * 60))
    );

    const timeUpCalled = useRef(false);

    useEffect(() => {
        if (remainingSeconds <= 0) {
            return;
        }

        const interval = window.setInterval(() => {
            setRemainingSeconds((previous) =>
                Math.max(0, previous - 1)
            );
        }, 1000);

        return () => window.clearInterval(interval);
    }, [remainingSeconds]);

    useEffect(() => {
        if (remainingSeconds === 0 && !timeUpCalled.current) {
            timeUpCalled.current = true;
            onTimeUp?.();
        }
    }, [remainingSeconds, onTimeUp]);

    const hours = Math.floor(remainingSeconds / 3600);
    const minutes = Math.floor((remainingSeconds % 3600) / 60);
    const seconds = remainingSeconds % 60;

    const formatTime = (value: number) =>
        String(value).padStart(2, "0");

    const isCritical = remainingSeconds <= 60;
    const isWarning = remainingSeconds <= 300;

    const timerClass = isCritical
        ? "critical"
        : isWarning
            ? "warning"
            : "normal";

    return (
        <section
            className={`exam-timer-card ${timerClass}`}
            aria-live="off"
            aria-label={`Time remaining: ${hours} hours, ${minutes} minutes, ${seconds} seconds`}
        >
            <div className="exam-timer-icon">
                ◷
            </div>

            <div className="exam-timer-information">
                <span>TIME REMAINING</span>

                <strong>
                    {hours > 0 && `${formatTime(hours)}:`}
                    {formatTime(minutes)}:{formatTime(seconds)}
                </strong>

                <small>
                    {remainingSeconds === 0
                        ? "Time is over"
                        : isCritical
                            ? "Less than one minute remaining"
                            : isWarning
                                ? "Time is running low"
                                : "Manage your time carefully"}
                </small>
            </div>
        </section>
    );
}

export default ExamTimer;
