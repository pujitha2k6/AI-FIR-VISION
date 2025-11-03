
import React from 'react';

export const Loader: React.FC = () => {
    const messages = [
        "Analyzing video frames...",
        "Detecting events and objects...",
        "Cross-referencing legal statutes...",
        "Checking for signs of manipulation...",
        "Generating preliminary report...",
        "Almost there..."
    ];

    const [message, setMessage] = React.useState(messages[0]);

    React.useEffect(() => {
        let index = 0;
        const interval = setInterval(() => {
            index = (index + 1) % messages.length;
            setMessage(messages[index]);
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-80 flex flex-col items-center justify-center z-50">
            <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-blue-500"></div>
            <p className="text-white text-lg mt-4 font-semibold">{message}</p>
        </div>
    );
};
