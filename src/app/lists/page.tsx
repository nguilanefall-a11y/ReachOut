"use client";

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import {
    Table,
    Search,
    Mail,
    Phone,
    Globe,
    MoreVertical,
    Trash2,
    Filter,
    Download,
    Eye,
    Sparkles,
    Loader2,
    CheckCircle2,
    MapPin
} from 'lucide-react';
import { getLists, getContacts, createPersonalizedEmail, updateContactStatus, deleteList } from '@/app/actions/contacts';

const ListsPage = () => {
    const [lists, setLists] = useState<any[]>([]);
    const [selectedListId, setSelectedListId] = useState<string | null>(null);
    const [contacts, setContacts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isPersonalizing, setIsPersonalizing] = useState<string | null>(null);

    useEffect(() => {
        loadLists();
    }, []);

    const loadLists = async () => {
        const result = await getLists();
        if (result.success) {
            setLists(result.data as any[]);
        }
    };

    const loadContacts = async (listId: string) => {
        setIsLoading(true);
        setSelectedListId(listId);
        const result = await getContacts(listId);
        if (result.success) {
            setContacts(result.data as any[]);
        }
        setIsLoading(false);
    };

    const handleStatusChange = async (contactId: string, newStatus: string) => {
        // Optimistic update
        setContacts(prev => prev.map(c =>
            c.id === contactId ? { ...c, status: newStatus } : c
        ));

        const result = await updateContactStatus(contactId, newStatus);
        if (!result.success) {
            console.error("Failed to update status");
            // Revert if needed, but for now just log
        }
    };

    const handleDeleteList = async (listId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm("Êtes-vous sûr de vouloir supprimer cette liste ? Cette action est irréversible et supprimera tous les contacts de la liste.")) {
            const result = await deleteList(listId);
            if (result.success) {
                setLists(lists.filter(l => l.id !== listId));
                if (selectedListId === listId) {
                    setSelectedListId(null);
                    setContacts([]);
                }
            } else {
                alert("Erreur lors de la suppression de la liste");
            }
        }
    };

    const handlePersonalizeAll = async () => {
        if (!selectedListId) return;

        for (const contact of contacts) {
            if (!contact.personalized_email && contact.email) {
                setIsPersonalizing(contact.id);
                await createPersonalizedEmail(contact.id);
            }
        }
        setIsPersonalizing(null);
        loadContacts(selectedListId);
    };

    return (
        <DashboardLayout>
            <div className="page-header animate-fade-in">
                <div>
                    <h1 className="page-title">Mes Listes de Prospects</h1>
                    <p className="page-subtitle">Gérez vos tableaux de leads et personnalisez vos emails.</p>
                </div>
            </div>

            <div className="lists-grid animate-fade-in">
                <div className="lists-sidebar glass-card">
                    <h3 className="sidebar-title">Tableaux</h3>
                    <div className="lists-nav">
                        {lists.map(list => (
                            <div key={list.id} className={`list-nav-item ${selectedListId === list.id ? 'active' : ''}`} onClick={() => loadContacts(list.id)}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                                    <Table size={16} />
                                    <span>{list.name}</span>
                                </div>
                                <button
                                    className="list-delete-btn"
                                    onClick={(e) => handleDeleteList(list.id, e)}
                                    title="Supprimer la liste"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        ))}
                        {lists.length === 0 && <p className="text-muted text-sm p-16">Aucun tableau enregistré.</p>}
                    </div>
                </div>

                <div className="list-content-area">
                    {selectedListId ? (
                        <div className="glass-card table-container">
                            <div className="table-header">
                                <h3 className="table-title">
                                    {lists.find(l => l.id === selectedListId)?.name}
                                </h3>
                                <div className="table-actions">
                                    <button
                                        className="btn-primary sparkles-btn"
                                        onClick={handlePersonalizeAll}
                                        disabled={isPersonalizing !== null}
                                    >
                                        <Sparkles size={18} />
                                        <span>Personnaliser tous les emails</span>
                                    </button>
                                </div>
                            </div>

                            <div className="table-wrapper">
                                <table className="leads-table">
                                    <thead>
                                        <tr>
                                            <th>Entreprise / Nom</th>
                                            <th>Localisation</th>
                                            <th>Site Web</th>
                                            <th>Téléphone</th>
                                            <th>Email</th>
                                            <th>Statut Appel</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {contacts.map(contact => (
                                            <tr key={contact.id}>
                                                <td>
                                                    <div className="contact-name-cell">
                                                        <div className="avatar">{contact.name.charAt(0)}</div>
                                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                            <span className="name">{contact.name}</span>
                                                            <span className="text-muted" style={{ fontSize: '11px' }}>{contact.type}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="icon-text text-muted">
                                                        {contact.location}
                                                    </div>
                                                    {contact.google_maps_url && (
                                                        <a href={contact.google_maps_url} target="_blank" rel="noopener noreferrer" className="link-text text-xs text-muted" style={{ display: 'inline-flex', marginTop: '4px' }}>
                                                            <MapPin size={10} />
                                                            <span>Voir sur Maps</span>
                                                        </a>
                                                    )}
                                                </td>
                                                <td>
                                                    {contact.website ? (
                                                        <a href={contact.website} target="_blank" rel="noopener noreferrer" className="link-text">
                                                            <Globe size={14} />
                                                            <span>Site</span>
                                                        </a>
                                                    ) : <span className="text-muted">-</span>}
                                                </td>
                                                <td>
                                                    {contact.phone ? (
                                                        <div className="icon-text">
                                                            <Phone size={14} />
                                                            <span>{contact.phone}</span>
                                                        </div>
                                                    ) : <span className="text-muted">-</span>}
                                                </td>
                                                <td>{contact.email || '-'}</td>
                                                <td>
                                                    <select
                                                        value={contact.status || 'new'}
                                                        onChange={(e) => handleStatusChange(contact.id, e.target.value)}
                                                        className={`status-select ${contact.status || 'new'}`}
                                                        onClick={(e) => e.stopPropagation()}
                                                    >
                                                        <option value="new">Nouveau</option>
                                                        <option value="to_call">A rappeler</option>
                                                        <option value="called">Déjà appelé</option>
                                                        <option value="do_not_call">Ne pas rappeler</option>
                                                    </select>
                                                </td>
                                                <td>
                                                    <div className="action-buttons">
                                                        <button className="icon-btn" title="Voir l'email"><Eye size={16} /></button>
                                                        <button className="icon-btn"><Trash2 size={16} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="empty-selection glass-card">
                            <Table size={48} className="text-muted mb-16" />
                            <h3>Sélectionnez un tableau pour voir les leads</h3>
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
                .lists-grid { display: grid; grid-template-columns: 280px 1fr; gap: 24px; align-items: start; }
                .lists-sidebar { padding: 16px 0; }
                .sidebar-title { padding: 0 16px 12px; font-size: 14px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; border-bottom: 1px solid var(--border); margin-bottom: 8px; }
                .lists-nav { display: flex; flex-direction: column; }
                .list-nav-item { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border: none; background: transparent; color: var(--text-muted); cursor: pointer; text-align: left; transition: all 0.2s; }
                .list-nav-item:hover { background: var(--input-bg); color: var(--text-main); }
                .list-nav-item:hover .list-delete-btn { opacity: 1; pointer-events: auto; }
                
                .list-delete-btn { opacity: 0; pointer-events: none; background: none; border: none; color: var(--text-muted); padding: 4px; border-radius: 4px; transition: all 0.2s; }
                .list-delete-btn:hover { background: rgba(239, 68, 68, 0.2); color: #ef4444; }
                .list-nav-item.active { background: var(--primary-glow); color: var(--primary); border-right: 3px solid var(--primary); }
                
                .table-container { padding: 0; overflow: hidden; }
                .table-header { padding: 20px 24px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; }
                .sparkles-btn { background: linear-gradient(135deg, var(--primary), #ec4899); border: none; color: white; }
                
                .avatar { width: 32px; height: 32px; border-radius: 8px; background: var(--input-bg); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; color: var(--primary); }
                .contact-name-cell { display: flex; align-items: center; gap: 12px; }
                .status-badge { display: flex; align-items: center; gap: 6px; padding: 4px 8px; border-radius: 6px; font-size: 12px; font-weight: 600; }
                .status-badge.success { background: rgba(16, 185, 129, 0.1); color: var(--success); }
                .status-badge.processing { background: var(--primary-glow); color: var(--primary); }

                .status-select { 
                    padding: 4px 10px; 
                    border-radius: 20px; 
                    border: none; 
                    font-size: 11px; 
                    font-weight: 600; 
                    cursor: pointer; 
                    outline: none; 
                    appearance: none; 
                    -webkit-appearance: none;
                    text-align: center;
                    width: auto;
                    min-width: 100px;
                }
                .status-select.new { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
                .status-select.to_call { background: rgba(245, 158, 11, 0.1); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.2); }
                .status-select.called { background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.2); }
                .status-select.do_not_call { background: rgba(239, 68, 68, 0.1); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.2); }

                .empty-selection { padding: 100px; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; }
            `}</style>
        </DashboardLayout>
    );
};

export default ListsPage;
