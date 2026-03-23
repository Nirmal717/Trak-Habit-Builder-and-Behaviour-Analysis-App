export default function StrategyCard({ strategy, noMargin = false }) {
    if (!strategy) return null;

    // Parse the formatted text strategy
    const parseStrategy = (text) => {
        const sections = text.split('## ').filter(Boolean);
        return sections.map(section => {
            const lines = section.split('\n').filter(Boolean);
            const title = lines[0];
            const principle = lines[1]?.replace(/\*/g, '') || '';
            const tips = lines.slice(2).map(line => line.replace(/^- /, ''));
            return { title, principle, tips };
        });
    };

    const parsedStrategy = parseStrategy(strategy);

    const cardStyles = noMargin 
        ? "bg-transparent p-0 mt-0 border-none" 
        : "bg-gradient-to-br from-indigo-900/30 to-purple-900/30 border border-indigo-700/50 rounded-2xl p-6 mt-6";

    return (
        <div className={cardStyles}>
            <div className={`flex items-center gap-2 mb-4 ${noMargin ? 'mt-0' : ''}`}>
                <span className="text-xl">🎯</span>
                <h3 className="text-lg font-bold text-white">Your Atomic Habits Strategy</h3>
            </div>

            <div className="space-y-4">
                {parsedStrategy.map((step, idx) => {
                    const colors = [
                        { bg: 'bg-yellow-900/10', border: 'border-yellow-700/30', text: 'text-yellow-500', icon: '1️⃣' },
                        { bg: 'bg-purple-900/10', border: 'border-purple-700/30', text: 'text-purple-500', icon: '2️⃣' },
                        { bg: 'bg-blue-900/10', border: 'border-blue-700/30', text: 'text-blue-500', icon: '3️⃣' },
                        { bg: 'bg-green-900/10', border: 'border-green-700/30', text: 'text-green-500', icon: '4️⃣' }
                    ];
                    const color = colors[idx] || colors[0];

                    return (
                        <div key={idx} className={`${color.bg} border ${color.border} rounded-xl p-4`}>
                            <div className="flex items-start gap-2 mb-2">
                                <span className="text-lg">{color.icon}</span>
                                <div className="min-w-0 flex-1">
                                    <h4 className={`text-sm font-bold ${color.text} truncate`}>{step.title}</h4>
                                    <p className="text-[10px] italic text-gray-400 mt-0.5 leading-tight">{step.principle}</p>
                                </div>
                            </div>
                            <ul className="space-y-1.5 ml-6">
                                {step.tips.map((tip, tipIdx) => (
                                    <li key={tipIdx} className="text-xs text-gray-300 flex items-start">
                                        <span className={`${color.text} mr-2 flex-shrink-0`}>•</span>
                                        <span className="leading-tight" dangerouslySetInnerHTML={{
                                            __html: tip.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>')
                                        }}></span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    );
                })}
            </div>

            {!noMargin && (
                <div className="mt-6 bg-indigo-900/30 border border-indigo-700/30 rounded-xl p-4">
                    <p className="text-xs text-gray-300">
                        <span className="font-bold text-indigo-400">💡 Pro Tip:</span> Review this strategy regularly.
                        Small actions compound!
                    </p>
                </div>
            )}
        </div>
    );
}

