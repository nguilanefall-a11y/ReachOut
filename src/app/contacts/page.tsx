"use client";

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import {
    Users,
    Search,
    Mail,
    Phone,
    Globe,
    MoreVertical,
    Trash2,
    UserPlus,
    Filter,
    Download
} from 'lucide-react';
import { getContacts } from '@/app/actions/contacts';

interface Contact {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    website: string | null;
    type: string;
    location: string;
}

const ContactsPage = () => {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const loadContacts = async () => {
            const result = await getContacts();
            if (result.success) {
                setContacts(result.data as Contact[]);
            } else {
                // Fallback to localStorage if DB fails
                const stored = localStorage.getItem('contacts');
                if (stored) setContacts(JSON.parse(stored));
            }
        };
        loadContacts();
    }, []);

    const deleteContact = (id: string) => {
        const updated = contacts.filter(c => c.id !== id);
        setContacts(updated);
        localStorage.setItem('contacts', JSON.stringify(updated));
    };

    const filteredContacts = contacts.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.type?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <DashboardLayout>
            <div className="page-header animate-fade-in">
                <div>
                    <h1 className="page-title">Contacts</h1>
                    <p className="page-subtitle">Manage your leads and mailing lists.</p>
                </div>
                <button className="btn-primary">
                    <UserPlus size={18} />
                    <span>Add Contact</span>
                </button>
            </div>

            <div className="stats-row animate-fade-in" style={{ animationDelay: '0.1s' }}>
                <div className="glass-card stat-card">
                    <Users className="stat-icon" size={24} />
                    <div className="stat-info">
                        <span className="stat-label">Total Contacts</span>
                        <span className="stat-value">{contacts.length}</span>
                    </div>
                </div>
                <div className="glass-card stat-card">
                    <Mail className="stat-icon" size={24} style={{ color: 'var(--success)' }} />
                    <div className="stat-info">
                        <span className="stat-label">With Email</span>
                        <span className="stat-value">{contacts.filter(c => c.email).length}</span>
                    </div>
                </div>
            </div>

            <div className="table-controls glass-card animate-fade-in" style={{ animationDelay: '0.2s' }}>
                <div className="search-bar">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search contacts..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="filter-actions">
                    <button className="btn-secondary">
                        <Filter size={18} />
                        <span>Filter</span>
                    </button>
                    <button className="btn-secondary">
                        <Download size={18} />
                        <span>Export</span>
                    </button>
                </div>
            </div>

            <div className="contacts-table-container glass-card animate-fade-in" style={{ animationDelay: '0.3s' }}>
                <table className="contacts-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Category</th>
                            <th>Location</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredContacts.length > 0 ? (
                            filteredContacts.map((contact) => (
                                <tr key={contact.id}>
                                    <td>
                                        <div className="contact-name-cell">
                                            <div className="avatar">{contact.name.charAt(0)}</div>
                                            <span>{contact.name}</span>
                                        </div>
                                    </td>
                                    <td>
                                        {contact.email ? (
                                            <div className="icon-text">
                                                <Mail size={14} />
                                                <span>{contact.email}</span>
                                            </div>
                                        ) : (
                                            <span className="text-muted">No email</span>
                                        )}
                                    </td>
                                    <td>
                                        <span className="badge">{contact.type}</span>
                                    </td>
                                    <td>{contact.location}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <button className="icon-btn" title="Delete" onClick={() => deleteContact(contact.id)}>
                                                <Trash2 size={16} />
                                            </button>
                                            <button className="icon-btn">
                                                <MoreVertical size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="empty-cell">
                                    <div className="empty-content">
                                        <Users size={40} className="empty-icon" />
                                        <p>No contacts found.</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <style jsx>{`
                .page-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 32px;
                }

                .page-title {
                    font-size: 32px;
                    font-weight: 800;
                    margin-bottom: 8px;
                    background: linear-gradient(to right, #fff, rgba(255,255,255,0.7));
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }

                .page-subtitle {
                    color: var(--text-muted);
                }

                .stats-row {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
                    gap: 20px;
                    margin-bottom: 32px;
                }

                .stat-card {
                    display: flex;
                    align-items: center;
                    gap: 20px;
                    padding: 24px;
                }

                .stat-icon {
                    width: 48px;
                    height: 48px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: rgba(var(--primary-rgb), 0.1);
                    color: var(--primary);
                    border-radius: 12px;
                    padding: 12px;
                }

                .stat-info {
                    display: flex;
                    flex-direction: column;
                }

                .stat-label {
                    font-size: 14px;
                    color: var(--text-muted);
                }

                .stat-value {
                    font-size: 24px;
                    font-weight: 700;
                }

                .table-controls {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 16px 24px;
                    margin-bottom: 24px;
                }

                .search-bar {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    background: rgba(255,255,255,0.05);
                    border: 1px solid var(--border);
                    border-radius: 10px;
                    padding: 8px 16px;
                    min-width: 300px;
                }

                .search-bar input {
                    background: transparent;
                    border: none;
                    color: white;
                    outline: none;
                    width: 100%;
                }

                .filter-actions {
                    display: flex;
                    gap: 12px;
                }

                .contacts-table-container {
                    padding: 0;
                    overflow: hidden;
                }

                .contacts-table {
                    width: 100%;
                    border-collapse: collapse;
                    text-align: left;
                }

                .contacts-table th {
                    padding: 16px 24px;
                    font-size: 13px;
                    font-weight: 600;
                    color: var(--text-muted);
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    border-bottom: 1px solid var(--border);
                }

                .contacts-table td {
                    padding: 16px 24px;
                    border-bottom: 1px solid var(--border);
                }

                .contacts-table tr:last-child td {
                    border-bottom: none;
                }

                .contact-name-cell {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .avatar {
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, var(--primary), #8b5cf6);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: 700;
                    font-size: 14px;
                }

                .icon-text {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .badge {
                    padding: 4px 10px;
                    background: rgba(255,255,255,0.05);
                    border: 1px solid var(--border);
                    border-radius: 6px;
                    font-size: 12px;
                }

                .action-buttons {
                    display: flex;
                    gap: 8px;
                }

                .icon-btn {
                    width: 32px;
                    height: 32px;
                    border-radius: 8px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: transparent;
                    border: 1px solid var(--border);
                    color: var(--text-muted);
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .icon-btn:hover {
                    background: rgba(255,255,255,0.05);
                    color: white;
                }

                .icon-btn:hover.trash {
                    color: var(--error);
                    border-color: var(--error);
                }

                .empty-cell {
                    padding: 80px !important;
                    text-align: center;
                }

                .empty-content {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 16px;
                }

                .empty-icon {
                    opacity: 0.2;
                }

            `}</style>
        </DashboardLayout>
    );
};

export default ContactsPage;
