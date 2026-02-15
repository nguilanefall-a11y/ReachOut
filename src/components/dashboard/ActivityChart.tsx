import React from 'react';

const ActivityChart = () => {
    // Empty data for initial state
    const data = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const max = 100;
    const min = 0;
    const range = max - min;

    // Calculate points for the SVG path
    const width = 100;
    const height = 100;
    const points = data.map((val, index) => {
        const x = (index / (data.length - 1)) * width;
        const y = height; // Flat line at bottom
        return `${x},${y}`;
    }).join(' ');

    const areaPoints = `0,${height} ${points} ${width},${height}`;

    return (
        <div className="glass-card chart-widget">
            <div className="chart-header">
                <h3 className="widget-title">Activity Overview</h3>
                <select className="chart-select">
                    <option>Last 7 days</option>
                    <option>Last 30 days</option>
                </select>
            </div>

            <div className="chart-container">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="chart-svg">
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                    </linearGradient>

                    <path
                        d={areaPoints}
                        fill="url(#chartGradient)"
                        className="chart-area"
                    />
                    <polyline
                        points={points}
                        fill="none"
                        stroke="var(--primary)"
                        strokeWidth="3" /* Thicker line */
                        strokeLinecap="round"
                        className="chart-line"
                    />
                </svg>

                {/* Tooltip-like markers (Optional visual flair) */}

            </div>

            <div className="chart-footer">
                <div className="metric">
                    <span className="metric-label">Emails Sent</span>
                    <span className="metric-value">0</span>
                </div>
                <div className="metric">
                    <span className="metric-label">Opened</span>
                    <span className="metric-value">0%</span>
                </div>
                <div className="metric">
                    <span className="metric-label">Clicked</span>
                    <span className="metric-value">0%</span>
                </div>
            </div>

            <style jsx>{`
        .chart-widget {
          padding: 24px;
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .chart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .widget-title {
          font-size: 16px;
          font-weight: 600;
          color: var(--text-main);
        }

        .chart-select {
          background: var(--input-bg);
          border: 1px solid transparent;
          color: var(--text-muted);
          font-size: 12px;
          padding: 4px 8px;
          border-radius: 8px;
          outline: none;
        }

        .chart-container {
          flex: 1;
          position: relative;
          min-height: 120px;
          margin-bottom: 24px;
        }

        .chart-svg {
          width: 100%;
          height: 100%;
          overflow: visible;
        }

        .chart-line {
          vector-effect: non-scaling-stroke;
          filter: drop-shadow(0 4px 6px var(--primary-glow));
          animation: drawLine 2s ease-out forwards;
        }
        
        @keyframes drawLine {
            from { stroke-dasharray: 1000; stroke-dashoffset: 1000; }
            to { stroke-dasharray: 1000; stroke-dashoffset: 0; }
        }

        .marker {
            position: absolute;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
            transform: translate(-50%, -50%);
        }
        
        .marker-dot {
            width: 10px;
            height: 10px;
            background: var(--bg-card);
            border: 2px solid var(--primary);
            border-radius: 50%;
            box-shadow: 0 0 0 4px var(--primary-glow);
        }
        
        .marker-label {
            background: var(--text-main);
            color: var(--bg-main);
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: 700;
            opacity: 0;
            transform: translateY(10px);
            animation: fadeIn 0.3s ease 1s forwards;
        }

        .chart-footer {
            display: flex;
            justify-content: space-between;
            padding-top: 16px;
            border-top: 1px solid var(--border);
        }
        
        .metric {
            display: flex;
            flex-direction: column;
            gap: 2px;
        }
        
        .metric-label {
            font-size: 11px;
            color: var(--text-muted);
            text-transform: uppercase;
            font-weight: 600;
        }
        
        .metric-value {
            font-size: 18px;
            font-weight: 700;
            color: var(--text-main);
        }
        
        .text-success { color: var(--success); }
        .text-accent { color: var(--accent); }
      `}</style>
        </div>
    );
};

export default ActivityChart;
