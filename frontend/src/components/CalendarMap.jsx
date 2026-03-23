import React from 'react';
import { startOfMonth, endOfMonth, eachDayOfInterval, format, isSameDay, getDay, startOfWeek, endOfWeek } from 'date-fns';

export default function CalendarMap({ history }) {
    const today = new Date();
    // Default to current month view for simplicity, or show a few recent months
    const monthStart = startOfMonth(today);
    const monthEnd = endOfMonth(today);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const dateFormat = "d";
    const days = eachDayOfInterval({
        start: startDate,
        end: endDate
    });

    const getStatusForDay = (day) => {
        const log = history.find(h => isSameDay(new Date(h.checkin_date), day));
        return log ? log.status : null;
    };

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Consistency Calendar ({format(today, 'MMMM yyyy')})</h3>

            <div className="grid grid-cols-7 gap-2 mb-2">
                {weekDays.map(day => (
                    <div key={day} className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        {day}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
                {days.map(day => {
                    const status = getStatusForDay(day);
                    let bgClass = "bg-gray-100";
                    let textClass = "text-gray-400";

                    if (format(day, 'M') !== format(monthStart, 'M')) {
                        bgClass = "bg-gray-50"; // Different month
                        textClass = "text-gray-200";
                    } else if (status === 'completed') {
                        bgClass = "bg-green-500";
                        textClass = "text-white font-bold";
                    } else if (status === 'skipped') {
                        bgClass = "bg-yellow-400";
                        textClass = "text-white";
                    } else if (status === 'failed') {
                        bgClass = "bg-red-500";
                        textClass = "text-white";
                    } else if (isSameDay(day, today)) {
                        bgClass = "bg-indigo-100 border-2 border-indigo-500";
                        textClass = "text-indigo-700 font-bold";
                    }

                    return (
                        <div
                            key={day.toString()}
                            className={`h-10 w-10 flex items-center justify-center rounded-full ${bgClass} ${textClass} text-sm transition-all duration-200`}
                            title={status ? `${format(day, 'PP')}: ${status}` : format(day, 'PP')}
                        >
                            {format(day, dateFormat)}
                        </div>
                    );
                })}
            </div>
            <div className="mt-4 flex gap-4 text-xs text-gray-500">
                <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-green-500"></div> Completed</div>
                <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-yellow-400"></div> Skipped</div>
                <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-red-500"></div> Failed</div>
            </div>
        </div>
    );
}
