import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: LucideIcon;
  variant: 'primary' | 'success' | 'accent' | 'warning';
}

const StatsCard = ({ title, value, change, trend, icon: Icon, variant }: StatsCardProps) => {
  return (
    <div className="glass-card stats-card">
      <div className="card-header">
        <div className={`icon-wrapper ${variant}`}>
          <Icon size={24} />
        </div>
        <span className={`trend ${trend}`}>
          {trend === 'up' ? '+' : ''}{change}
        </span>
      </div>

      <div className="card-body">
        <h3 className="stats-value">{value}</h3>
        <p className="stats-title">{title}</p>
      </div>

      <style jsx>{`
        .stats-card {
          flex: 1;
          min-width: 240px;
          background: var(--glass-bg);
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 20px;
        }

        .icon-wrapper {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .icon-wrapper.primary { background: var(--primary-glow); color: var(--primary); }
        .icon-wrapper.success { background: var(--success-glow); color: var(--success); }
        .icon-wrapper.accent { background: var(--accent-glow); color: var(--accent); }
        .icon-wrapper.warning { background: var(--warning-glow); color: var(--warning); }

        .trend {
          font-size: 13px;
          font-weight: 600;
          padding: 4px 8px;
          border-radius: 8px;
        }

        .trend.up {
          color: var(--success);
          background: var(--success-glow);
        }

        .trend.down {
          color: var(--error);
          background: var(--error-glow);
        }

        .trend.neutral {
          color: var(--text-muted);
          background: var(--input-bg);
        }

        .stats-value {
          font-size: 32px;
          font-weight: 700;
          margin-bottom: 4px;
          color: var(--text-main);
        }

        .stats-title {
          font-size: 14px;
          color: var(--text-muted);
          font-weight: 500;
        }
      `}</style>
    </div>
  );
};

export default StatsCard;
