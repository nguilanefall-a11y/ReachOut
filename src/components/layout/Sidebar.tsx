import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Send,
  Users,
  Settings,
  BarChart3,
  Search,
  Zap
} from 'lucide-react';

const Sidebar = () => {
  const pathname = usePathname();

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Lead Finder', icon: Search, path: '/leads' },
    { name: 'Mes Tableaux', icon: BarChart3, path: '/lists' },
    { name: 'Campaigns', icon: Send, path: '/campaigns' },
    { name: 'Contacts', icon: Users, path: '/contacts' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];

  return (
    <div className="floating-dock">
      <div className="dock-logo">
        <div className="logo-glow">
          <Zap className="logo-icon" size={24} />
        </div>
        <span className="logo-text">ReachOut</span>
      </div>

      <nav className="dock-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;

          return (
            <Link
              key={item.path}
              href={item.path}
              className={`dock-item ${isActive ? 'active' : ''}`}
            >
              <div className="icon-container">
                <Icon size={22} />
              </div>
              <span className="dock-label">{item.name}</span>
              {isActive && <div className="active-dot"></div>}
            </Link>
          );
        })}
      </nav>

      <div className="dock-footer">
        <div className="quota-pill">
          <div className="quota-fill" style={{ width: '85%' }}></div>
          <span className="quota-text">85% Used</span>
        </div>
      </div>

      <style jsx>{`
        .floating-dock {
          width: 240px;
          height: calc(100vh - 40px);
          position: fixed;
          top: 20px;
          left: 20px;
          background: var(--sidebar-bg);
          backdrop-filter: blur(40px);
          -webkit-backdrop-filter: blur(40px);
          border: 1px solid var(--glass-border);
          border-radius: 24px;
          box-shadow: var(--shadow-lg);
          display: flex;
          flex-direction: column;
          padding: 24px 16px;
          z-index: 50;
          transition: all 0.3s ease;
        }

        .dock-logo {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 40px;
          padding: 0 12px;
        }

        .logo-glow {
            width: 40px;
            height: 40px;
            background: linear-gradient(135deg, var(--primary), var(--accent));
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 0 20px rgba(var(--primary-rgb), 0.4);
        }

        .logo-icon {
          color: white;
        }

        .logo-text {
          font-size: 20px;
          font-weight: 700;
          letter-spacing: -0.02em;
          color: white;
        }

        .dock-nav {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .dock-item {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 12px 16px;
          border-radius: 16px;
          color: var(--text-muted);
          text-decoration: none;
          transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
          position: relative;
          overflow: hidden;
        }

        .dock-item:hover {
          background: rgba(255, 255, 255, 0.08);
          color: white;
          transform: translateX(4px);
        }

        .dock-item.active {
          background: rgba(255, 255, 255, 0.15);
          color: white;
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        }
        
        .dock-item.active .icon-container {
            color: var(--primary);
        }

        .active-dot {
            width: 4px;
            height: 4px;
            background: var(--primary);
            border-radius: 50%;
            box-shadow: 0 0 10px var(--primary);
            position: absolute;
            right: 16px;
        }

        .dock-label {
            font-weight: 500;
            font-size: 15px;
        }

        .dock-footer {
          margin-top: auto;
          padding-top: 20px;
        }
        
        .quota-pill {
            background: rgba(0,0,0,0.3);
            border-radius: 99px;
            height: 32px;
            position: relative;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .quota-fill {
            position: absolute;
            left: 0;
            top: 0;
            bottom: 0;
            background: linear-gradient(90deg, var(--primary), var(--accent));
            opacity: 0.5;
        }
        
        .quota-text {
            position: relative;
            font-size: 11px;
            font-weight: 700;
            z-index: 1;
            color: white;
            text-shadow: 0 1px 2px rgba(0,0,0,0.5);
        }
      `}</style>
    </div>
  );
};

export default Sidebar;
