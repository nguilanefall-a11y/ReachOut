"use client";

import React from 'react';
import { Bell, Search, User, Sun, Moon } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

const Header = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="header animate-fade-in">
      <div className="search-bar">
        <Search size={18} className="search-icon" />
        <input type="text" placeholder="Search campaigns, contacts..." />
      </div>

      <div className="header-actions">
        <button className="icon-btn theme-toggle" onClick={toggleTheme}>
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <button className="icon-btn">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="user-profile">
          <div className="user-info">
            <span className="user-name">Alpha User</span>
            <span className="user-role">Premium Plan</span>
          </div>
          <div className="avatar">
            <User size={20} />
          </div>
        </div>
      </div>

      <style jsx>{`
        .header {
          height: 72px;
          padding: 0 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          top: 0;
          z-index: 40;
          background: transparent; /* Transparent, content floats */
          margin-bottom: 20px;
        }
        
        /* If we want a true floating header bar inside the main content: */
        /* But here we might just want minimal header since sidebar is the dock */

        .search-bar {
          display: flex;
          align-items: center;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          padding: 10px 20px;
          border-radius: 99px; /* Floating Pill */
          width: 380px;
          gap: 12px;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          box-shadow: var(--shadow-sm);
          transition: all 0.3s ease;
        }
        
        .search-bar:focus-within {
          box-shadow: 0 4px 20px rgba(0,0,0,0.2);
          border-color: var(--primary);
          background: rgba(255, 255, 255, 0.1);
        }

        .search-icon {
          color: var(--text-muted);
        }

        .search-bar input {
          background: none;
          border: none;
          outline: none;
          color: var(--text-main);
          width: 100%;
          font-size: 14px;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .icon-btn {
          position: relative;
          color: var(--text-main);
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: all 0.2s ease;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          backdrop-filter: blur(20px);
        }
        
        .icon-btn:hover {
          background: rgba(255, 255, 255, 0.2);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .notification-dot {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 8px;
          height: 8px;
          background: var(--error);
          border-radius: 50%;
          border: 2px solid var(--bg-main);
        }

        .user-profile {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 6px 16px 6px 6px;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          border-radius: 99px;
          backdrop-filter: blur(20px);
        }

        .user-info {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          margin-right: 4px;
        }

        .user-name {
          font-size: 14px;
          font-weight: 600;
          color: var(--text-main);
          line-height: 1.2;
        }

        .user-role {
          font-size: 11px;
          color: var(--text-muted);
          line-height: 1.2;
          font-weight: 500;
        }

        .avatar {
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg, var(--primary), var(--accent));
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        }
      `}</style>
    </header>
  );
};

export default Header;
