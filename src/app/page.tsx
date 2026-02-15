"use client";

import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatsCard from '@/components/dashboard/StatsCard';
import ActivityChart from '@/components/dashboard/ActivityChart';
import {
  Mail,
  Send,
  MousePointer2,
  Eye,
  Plus,
  MoreVertical,
  ChevronRight
} from 'lucide-react';

export default function Home() {
  const recentCampaigns: any[] = [];

  return (
    <DashboardLayout>
      <div className="dashboard-header animate-fade-in">
        <div>
          <h1 className="page-title">Welcome back, Alpha</h1>
          <p className="page-subtitle">Your outreach infrastructure is ready for action.</p>
        </div>
        <button className="btn-primary create-btn">
          <Plus size={18} />
          <span>New Campaign</span>
        </button>
      </div>

      {/* Bento Grid layout - unified container */}
      <div className="dashboard-grid">

        {/* Row 1: Stats (4 items, each span 3) */}
        <div className="section-card grid-col-3 stats-card animate-enter delay-100">
          <div className="stat-header">
            <Send size={16} className="text-muted" />
            <span className="stat-label">Total Sent</span>
          </div>
          <div className="stat-value">0</div>
          <div className="stat-trend neutral">--</div>
        </div>

        <div className="section-card grid-col-3 stats-card animate-enter delay-100">
          <div className="stat-header">
            <Eye size={16} className="text-muted" />
            <span className="stat-label">Open Rate</span>
          </div>
          <div className="stat-value">0%</div>
          <div className="stat-trend neutral">--</div>
        </div>

        <div className="section-card grid-col-3 stats-card animate-enter delay-100">
          <div className="stat-header">
            <MousePointer2 size={16} className="text-muted" />
            <span className="stat-label">Click Rate</span>
          </div>
          <div className="stat-value">0%</div>
          <div className="stat-trend neutral">--</div>
        </div>

        <div className="section-card grid-col-3 stats-card animate-enter delay-100">
          <div className="stat-header">
            <Mail size={16} className="text-muted" />
            <span className="stat-label">Replies</span>
          </div>
          <div className="stat-value">0</div>
          <div className="stat-trend neutral">--</div>
        </div>

        {/* Row 2: Main Activity (Span 8) & System Status (Span 4) */}
        <div className="section-card grid-col-8 grid-row-2 animate-enter delay-200">
          <div className="section-title">
            <span>Activity Overview</span>
          </div>
          <div className="flex-1 w-full h-full min-h-[200px] flex items-center justify-center text-muted text-sm">
            No activity recorded yet.
          </div>
        </div>

        <div className="section-card grid-col-4 grid-row-2 animate-enter delay-200">
          <div className="section-title">
            <span>System Health</span>
          </div>
          <div className="h-full flex flex-col items-center justify-center gap-4">
            <div className="health-circle">
              <span className="health-score">100%</span>
            </div>
            <div className="flex w-full justify-between px-4 text-xs text-muted">
              <span>API: Operational</span>
              <span>SMTP: Ready</span>
            </div>
          </div>
        </div>

        {/* Row 3: Campaigns (Span 6) & Quick Actions (Span 3) & Invite (Span 3) */}
        <div className="section-card grid-col-6 animate-enter delay-300">
          <div className="section-title">
            <span>Active Campaigns</span>
          </div>
          <div className="campaigns-list h-full flex items-center justify-center">
            <div className="text-center">
              <p className="text-sm text-muted mb-4">No active campaigns</p>
              <button className="btn-primary">Create First Campaign</button>
            </div>
          </div>
        </div>

        <div className="section-card grid-col-3 animate-enter delay-300">
          <div className="section-title">
            <span>Quick Actions</span>
          </div>
          <div className="flex flex-col gap-3 mt-auto mb-auto">
            <button className="create-btn w-full justify-center">New Campaign</button>
            <button className="create-btn w-full justify-center" style={{ background: 'var(--input-bg)', color: 'var(--text-main)' }}>Add Leads</button>
          </div>
        </div>

        <div className="section-card grid-col-3 invite-card animate-enter delay-300" style={{ background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1))', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
          <div className="h-full flex flex-col justify-center">
            <h3 className="font-semibold text-main mb-2">Pro Plan</h3>
            <p className="text-muted text-xs mb-4">Upgrade for unlimited sends.</p>
            <button className="btn-secondary w-full text-xs">Upgrade</button>
          </div>
        </div>

      </div>

      <style jsx>{`
        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 32px;
          padding: 0 4px;
        }

        .page-title {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 32px;
          font-weight: 600;
          color: var(--text-main);
          letter-spacing: -0.02em;
          margin-bottom: 4px;
        }

        .page-subtitle {
          color: var(--text-muted);
          font-size: 14px;
          font-weight: 400;
        }

        .create-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          height: 36px;
          padding: 0 16px;
          font-size: 13px;
          border-radius: 6px;
          background: var(--text-main);
          color: #000;
          font-weight: 600;
          transition: all 0.2s ease;
          box-shadow: 0 1px 2px rgba(0,0,0,0.1);
        }
        
        .create-btn:hover {
          background: #fff;
          transform: translateY(-1px);
        }
        
        /* Bento Grid System */
        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(12, 1fr);
          grid-auto-rows: minmax(140px, auto);
          gap: 16px;
          margin-bottom: 32px;
          min-height: 800px;
        }
        
        /* Spans */
        .grid-col-12 { grid-column: span 12; }
        .grid-col-8 { grid-column: span 8; }
        .grid-col-6 { grid-column: span 6; }
        .grid-col-4 { grid-column: span 4; }
        .grid-col-3 { grid-column: span 3; }
        
        .grid-row-2 { grid-row: span 2; }
        
        /* Stats Card specific styling within Bento */
        .stats-card {
            padding: 20px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            min-height: 140px;
        }
        
        .stat-header {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 12px;
        }
        
        .stat-label {
            font-size: 13px;
            font-weight: 500;
            color: var(--text-muted);
        }
        
        .stat-value {
            font-size: 28px;
            font-weight: 700;
            color: var(--text-main);
            letter-spacing: -0.02em;
        }
        
        .stat-trend {
            font-size: 12px;
            font-weight: 600;
            align-self: flex-start;
            padding: 2px 8px;
            border-radius: 4px;
            background: var(--input-bg);
            margin-top: 4px;
        }
        
        .stat-trend.positive { color: var(--success); background: rgba(16, 185, 129, 0.1); }
        .stat-trend.neutral { color: var(--text-muted); }

        .section-card {
          padding: 24px;
          display: flex;
          flex-direction: column;
          background: var(--glass-bg);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          box-shadow: var(--glass-shadow);
          transition: border-color 0.2s ease;
        }
        
        .section-card:hover { border-color: var(--border-active); }

        .section-title {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 15px;
          font-weight: 600;
          color: var(--text-main);
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 8px;
          letter-spacing: -0.01em;
        }

        /* Utils */
        .h-full { height: 100%; }
        .justify-center { justify-content: center; }
        .items-center { align-items: center; }
        .mb-8 { margin-bottom: 24px; }
        .w-full { width: 100%; }
        
        /* List Items - Clean & Minimal */
        .campaigns-list { display: flex; flex-direction: column; gap: 8px; }
        
        .campaign-item {
            display: flex;
            align-items: center;
            padding: 12px 16px;
            background: transparent;
            border-radius: var(--radius-md);
            border: 1px solid transparent;
            transition: all 0.2s ease;
        }
        
        .campaign-item:hover {
            background: var(--glass-highlight);
            border-color: var(--border);
        }
        
        .camp-icon {
          width: 32px;
          height: 32px;
          background: var(--input-bg);
          color: var(--text-main);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 12px;
          font-size: 14px;
        }
        
        .camp-name { font-size: 14px; font-weight: 500; color: var(--text-main); }
        .camp-date { font-size: 12px; color: var(--text-muted); }
        
        .status-badge {
            font-size: 11px;
            padding: 2px 8px;
            border-radius: 4px;
            font-weight: 500;
            background: var(--input-bg);
            border: 1px solid var(--border);
            color: var(--text-muted);
        }
        
        .status-badge.running { color: var(--success); border-color: rgba(16, 185, 129, 0.2); background: rgba(16, 185, 129, 0.05); }
        
        .health-circle {
          width: 140px;
          height: 140px;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .health-circle::after {
            content: '';
            width: 100%;
            height: 100%;
            border-radius: 50%;
            border: 12px solid var(--input-bg);
            border-top-color: var(--success);
            border-right-color: var(--success);
            transform: rotate(-45deg);
        }
        
        .health-score { position: absolute; font-size: 32px; font-weight: 700; color: var(--text-main); }
      `}</style>
    </DashboardLayout>
  );
}
