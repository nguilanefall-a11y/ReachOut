"use client";

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import {
  Search,
  MapPin,
  Filter,
  Download,
  Users,
  Mail,
  Phone,
  Globe,
  Loader2,
  CheckCircle2,
  Plus,
  ListPlus,
  Sparkles,
  X,
  Send
} from 'lucide-react';
import { saveContact, saveList } from '@/app/actions/contacts';
import { generateDrafts } from '@/app/actions/outreach';
import { sendEmail } from '@/app/actions/sendMail';

interface Lead {
  id: string;
  name: string;
  type: string;
  location: string;
  email: string | null;
  phone: string | null;
  website: string | null;
  sourceUrl?: string; // Google Maps URL
  status: 'new' | 'added';
}

const LeadsPage = () => {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('Paris, France');
  const [limit, setLimit] = useState(50);
  const [searchMode, setSearchMode] = useState<'email' | 'fast'>('fast');

  // Post-search filters
  const [filterEmail, setFilterEmail] = useState(false);
  const [filterPhone, setFilterPhone] = useState(false);
  const [filterNoWebsite, setFilterNoWebsite] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [automationStep, setAutomationStep] = useState(0);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isGenerating, setIsGenerating] = useState(false);
  const [drafts, setDrafts] = useState<any[]>([]);
  const [showReview, setShowReview] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Persistence Logic
  useEffect(() => {
    const savedState = sessionStorage.getItem('leadFinderState');
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        setQuery(parsed.query || '');
        setLocation(parsed.location || 'Paris, France');
        setLimit(parsed.limit || 50);
        setSearchMode(parsed.searchMode || 'fast');
        setFilterEmail(parsed.filterEmail || false);
        setFilterPhone(parsed.filterPhone || false);
        setFilterNoWebsite(parsed.filterNoWebsite || false);
        if (Array.isArray(parsed.leads)) {
          setLeads(parsed.leads);
        }
      } catch (e) {
        console.error("Failed to restore state", e);
      }
    }
  }, []);

  useEffect(() => {
    const state = {
      query,
      location,
      limit,
      searchMode,
      filterEmail,
      filterPhone,
      filterNoWebsite,
      leads
    };
    sessionStorage.setItem('leadFinderState', JSON.stringify(state));
  }, [query, location, limit, searchMode, filterEmail, filterPhone, filterNoWebsite, leads]);


  // Filtered leads calculation
  const filteredLeads = leads.filter(lead => {
    if (filterEmail && !lead.email) return false;
    if (filterPhone && !lead.phone) return false;
    if (filterNoWebsite && lead.website) return false;
    return true;
  });

  const automationSteps = searchMode === 'email' ? [
    "Analyzing business directories...",
    "Scanning business websites for contacts...",
    "Extracting and verifying emails with IA...",
    "Finalizing high-quality results..."
  ] : [
    "Scanning business directories...",
    "Extracting phone numbers...",
    "Verifying business status...",
    "Finalizing results..."
  ];

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query || !location) return;

    setIsLoading(true);
    setAutomationStep(0);
    setLeads([]);
    setSelectedIds(new Set());

    const stepInterval = setInterval(() => {
      setAutomationStep(prev => prev < 3 ? prev + 1 : prev);
    }, 1500);

    try {
      const params = new URLSearchParams({
        q: query,
        location: location,
        limit: limit.toString(),
        mode: searchMode,
        noWebsite: filterNoWebsite.toString(),
        requireEmail: filterEmail.toString(),
        requirePhone: filterPhone.toString(),
      });

      const response = await fetch(`/api/leads?${params.toString()}`);
      const data = await response.json();

      if (Array.isArray(data)) {
        setLeads(data);
      }
    } catch (err) {
      console.error("Erreur lors de la recherche", err);
    } finally {
      clearInterval(stepInterval);
      setAutomationStep(3);
      setTimeout(() => setIsLoading(false), 500);
    }
  };

  const addLeadToContacts = async (id: string) => {
    const leadToAdd = leads.find(l => l.id === id);
    if (!leadToAdd) return;

    const result = await saveContact({
      ...leadToAdd,
      email: leadToAdd.email || null,
      phone: leadToAdd.phone || null,
      website: leadToAdd.website || null,
      google_maps_url: leadToAdd.sourceUrl || undefined
    });
    if (result.success) {
      setLeads(leads.map(lead =>
        lead.id === id ? { ...lead, status: 'added' } : lead
      ));
    }
  };

  const handleBulkSave = async () => {
    const leadsToSave = leads.filter(l => selectedIds.has(l.id));
    if (leadsToSave.length === 0) return;

    const listName = `${query} - ${location} (${new Date().toLocaleDateString()})`;
    const result = await saveList(listName, leadsToSave);

    if (result.success) {
      alert(`${leadsToSave.length} leads enregistrés dans la liste "${listName}"`);
      setLeads(leads.map(lead =>
        selectedIds.has(lead.id) ? { ...lead, status: 'added' } : lead
      ));
      setSelectedIds(new Set());
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredLeads.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredLeads.map(l => l.id)));
    }
  };

  const handleGenerateEmails = async () => {
    const selectedLeads = leads.filter(l => selectedIds.has(l.id));
    if (selectedLeads.length === 0) return;

    setIsGenerating(true);
    try {
      const result = await generateDrafts(selectedLeads);
      if (result.success) {
        setDrafts(result.drafts);
        setShowReview(true);
      }
    } catch (err) {
      console.error("Erreur lors de la génération", err);
      alert("Une erreur est survenue lors de la génération des emails.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSendAll = async () => {
    setIsSending(true);
    let successCount = 0;

    for (const draft of drafts) {
      if (!draft.email) continue;
      const result = await sendEmail({
        to: draft.email,
        subject: draft.subject,
        body: draft.body,
        fromName: "Alpha"
      });
      if (result.success) successCount++;
    }

    alert(`${successCount} emails envoyés avec succès !`);
    setIsSending(false);
    setShowReview(false);
    setSelectedIds(new Set());
  };

  // List Management State
  const [showListModal, setShowListModal] = useState(false);
  const [existingLists, setExistingLists] = useState<any[]>([]);
  const [newListName, setNewListName] = useState('');
  const [targetListId, setTargetListId] = useState('');
  const [isSavingList, setIsSavingList] = useState(false);

  const handleOpenListModal = async () => {
    const result = await import('@/app/actions/contacts').then(m => m.getLists());
    if (result.success) {
      setExistingLists(result.data as any[]);
    }
    setShowListModal(true);
  };

  const handleAddToList = async () => {
    setIsSavingList(true);
    const selectedLeads = leads.filter(l => selectedIds.has(l.id));

    try {
      let listId = targetListId;

      // Create new list if needed
      if (!listId && newListName) {
        const { saveList } = await import('@/app/actions/contacts');
        const result = await saveList(newListName, []);
        if (result.success && result.listId) {
          listId = result.listId;
        }
      }

      if (listId) {
        const { addLeadsToList } = await import('@/app/actions/contacts');
        // Map leads to ContactInput
        const contacts = selectedLeads.map(l => ({
          id: l.id,
          name: l.name,
          type: l.type,
          location: l.location,
          email: l.email || null,
          phone: l.phone || null,
          website: l.website || null,
          google_maps_url: l.sourceUrl || undefined
        }));

        await addLeadsToList(listId, contacts);
        alert("Leads ajoutés au dossier avec succès !");
        setShowListModal(false);
        setNewListName('');
        setTargetListId('');
        setSelectedIds(new Set());
      }
    } catch (error) {
      console.error("Error adding to list:", error);
      alert("Erreur lors de l'ajout au dossier.");
    } finally {
      setIsSavingList(false);
    }
  };

  const handleExportCSV = () => {
    const leadsToExport = filteredLeads;
    if (leadsToExport.length === 0) return;

    const headers = ["Entreprise", "Type", "Localisation", "Site Web", "Email", "Téléphone", "Google Maps"];
    const csvContent = [
      headers.join(","),
      ...leadsToExport.map(lead => [
        `"${lead.name.replace(/"/g, '""')}"`,
        `"${lead.type.replace(/"/g, '""')}"`,
        `"${lead.location.replace(/"/g, '""')}"`,
        `"${lead.website || ''}"`,
        `"${lead.email || ''}"`,
        `"${lead.phone || ''}"`,
        `"${(lead as any).sourceUrl || ''}"`
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `leads_${query.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  return (
    <DashboardLayout>
      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">Lead Finder</h1>
          <p className="page-subtitle">Extract and find professional contact details from the web.</p>
        </div>
      </div>

      <div className="search-controls glass-card animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <form onSubmit={handleSearch} className="search-form-container">
          <div className="search-row">
            <div className="input-group">
              <Search size={20} className="input-icon" />
              <div className="input-wrapper">
                <label>Recherche</label>
                <input
                  type="text"
                  placeholder="Coiffeur, Restaurant..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>
            <div className="input-divider"></div>
            <div className="input-group">
              <MapPin size={20} className="input-icon" />
              <div className="input-wrapper">
                <label>Où ?</label>
                <input
                  type="text"
                  placeholder="Paris, France"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>
            <div className="input-divider"></div>
            <div className="input-group" style={{ maxWidth: '120px' }}>
              <Users size={20} className="input-icon" />
              <div className="input-wrapper">
                <label>Max Leads</label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={limit}
                  onChange={(e) => setLimit(parseInt(e.target.value))}
                />
              </div>
            </div>
          </div>

          <div className="mode-selector">
            <button
              type="button"
              className={`mode-btn ${searchMode === 'email' ? 'active' : ''}`}
              onClick={() => setSearchMode('email')}
            >
              <Mail size={16} />
              <span>Email Hunt (Deep Crawl)</span>
            </button>
            <button
              type="button"
              className={`mode-btn ${searchMode === 'fast' ? 'active' : ''}`}
              onClick={() => setSearchMode('fast')}
            >
              <Sparkles size={16} />
              <span>Pro Search (Fast)</span>
            </button>
          </div>

          <div className="pre-filters">
            <label className="criteria-label">Critères de recherche :</label>
            <div className="filters-row">
              <label className={`filter-chip ${filterNoWebsite ? 'active' : ''}`}>
                <input
                  type="checkbox"
                  checked={filterNoWebsite}
                  onChange={e => setFilterNoWebsite(e.target.checked)}
                />
                <span>🚫 Sans Site Web Uniquement</span>
              </label>
            </div>
          </div>

          <button type="submit" className="btn-primary search-btn" disabled={isLoading}>
            {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Trouver des Leads"}
          </button>
        </form>
      </div>

      <div className="results-container animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="results-header">
          <div className="results-info">
            <h2 className="results-count">
              {leads.length > 0 ? `${filteredLeads.length} leads trouvés` : "Prêt pour la recherche"}
            </h2>
          </div>

          <div className="results-actions">
            {leads.length > 0 && selectedIds.size === 0 && (
              <button className="btn-secondary" onClick={toggleSelectAll} style={{ fontSize: '12px', padding: '0 12px' }}>
                <CheckCircle2 size={14} />
                <span>Tout sélectionner</span>
              </button>
            )}
            {selectedIds.size > 0 && (
              <>
                <button className="btn-primary bulk-action" onClick={handleOpenListModal}>
                  <ListPlus size={18} />
                  <span>Ajouter au dossier ({selectedIds.size})</span>
                </button>
                <button className="btn-primary email-action" onClick={handleGenerateEmails} disabled={isGenerating}>
                  {isGenerating ? <Loader2 className="animate-spin" size={18} /> : <Mail size={18} />}
                  <span>Générer Emails ({selectedIds.size})</span>
                </button>
              </>
            )}
            <button className="btn-secondary" onClick={handleExportCSV}>
              <Download size={18} />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="leads-table-container glass-card">
          {isLoading ? (
            <div className="automation-loader">
              <div className="loader-orbit">
                <Loader2 size={48} className="animate-spin text-primary" />
                <div className="pulsing-circle"></div>
              </div>
              <h3>Analyse du Web en cours...</h3>
              <div className="step-indicator">
                <span className="current-step">{automationSteps[automationStep]}</span>
                <div className="progress-mini-bar">
                  <div className="progress-mini-fill" style={{ width: `${(automationStep + 1) * 25}%` }}></div>
                </div>
              </div>
            </div>
          ) : leads.length === 0 ? (
            <div className="empty-state">
              <Users size={48} className="empty-icon" />
              <h3>Recherchez des prospects pour commencer</h3>
              <p>Sélectionnez un mode et lancez la recherche.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="leads-table">
                <thead>
                  <tr>
                    <th style={{ width: '50px', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                          type="checkbox"
                          checked={selectedIds.size === filteredLeads.length && filteredLeads.length > 0}
                          onChange={toggleSelectAll}
                        />
                        {selectedIds.size > 0 && <span style={{ fontSize: '10px', color: 'var(--primary)' }}>({selectedIds.size})</span>}
                      </div>
                    </th>
                    <th>Entreprise</th>
                    <th>Catégorie</th>
                    <th>Localisation</th>
                    <th>Site Web</th>
                    <th>Email</th>
                    <th>Téléphone</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className={lead.status === 'added' ? 'row-added' : ''}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedIds.has(lead.id)}
                          onChange={() => toggleSelect(lead.id)}
                        />
                      </td>
                      <td>
                        <div className="company-info">
                          <span className="company-name">{lead.name}</span>
                        </div>
                      </td>
                      <td><span className="type-badge">{lead.type}</span></td>
                      <td>
                        <div className="icon-text text-sm">
                          <MapPin size={12} />
                          <span>{lead.location}</span>
                        </div>
                      </td>
                      <td>
                        {lead.website ? (
                          <a href={lead.website} target="_blank" rel="noopener noreferrer" className="link-text">
                            <Globe size={14} />
                            <span>Site Web</span>
                          </a>
                        ) : (
                          <a href={(lead as any).sourceUrl || '#'} target="_blank" rel="noopener noreferrer" className="link-text no-website">
                            <Search size={14} />
                            <span>No Website (Google)</span>
                          </a>
                        )}
                      </td>
                      <td>
                        {lead.email ? (
                          <div className="email-cell">
                            <Mail size={14} className="text-primary" />
                            <span>{lead.email}</span>
                          </div>
                        ) : <span className="text-muted">-</span>}
                      </td>
                      <td>
                        {lead.phone ? (
                          <div className="phone-cell">
                            <Phone size={14} className="text-primary" />
                            <span>{lead.phone}</span>
                          </div>
                        ) : <span className="text-muted">-</span>}
                      </td>
                      <td>
                        <button
                          className={`action-btn ${lead.status === 'added' ? 'btn-added' : 'btn-add'}`}
                          onClick={() => addLeadToContacts(lead.id)}
                          disabled={lead.status === 'added'}
                        >
                          {lead.status === 'added' ? <CheckCircle2 size={16} /> : <Plus size={16} />}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showReview && (
        <div className="modal-overlay">
          <div className="review-modal glass-card animate-scale-up">
            <div className="modal-header">
              <div className="header-info">
                <h2>Vérification des Emails ({drafts.length})</h2>
                <p>Relisez les emails personnalisés par Gemini avant l'envoi.</p>
              </div>
              <button className="close-btn" onClick={() => setShowReview(false)}>
                <X size={24} />
              </button>
            </div>

            <div className="modal-content">
              {drafts.map((draft, idx) => (
                <div key={idx} className="draft-card">
                  <div className="draft-header">
                    <h3>{draft.leadName}</h3>
                    <span className="email-target">{draft.email || "Email non trouvé"}</span>
                  </div>
                  <div className="draft-subject">
                    <label>Objet :</label>
                    <input
                      type="text"
                      value={draft.subject}
                      onChange={(e) => {
                        const newDrafts = [...drafts];
                        newDrafts[idx].subject = e.target.value;
                        setDrafts(newDrafts);
                      }}
                    />
                  </div>
                  <div className="draft-body">
                    <label>Message :</label>
                    <textarea
                      value={draft.body}
                      onChange={(e) => {
                        const newDrafts = [...drafts];
                        newDrafts[idx].body = e.target.value;
                        setDrafts(newDrafts);
                      }}
                      rows={10}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowReview(false)}>Annuler</button>
              <button
                className="btn-primary"
                onClick={handleSendAll}
                disabled={isSending || drafts.some(d => !d.email)}
              >
                {isSending ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                <span>{isSending ? "Envoi en cours..." : `Envoyer les ${drafts.length} emails`}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showListModal && (
        <div className="modal-overlay">
          <div className="review-modal" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <div className="header-info">
                <h2>Ajouter au dossier</h2>
                <p>{selectedIds.size} leads sélectionnés</p>
              </div>
              <button className="close-btn" onClick={() => setShowListModal(false)}><X size={20} /></button>
            </div>

            <div className="modal-content">
              <div className="draft-subject">
                <label>Choisir un dossier existant</label>
                <select
                  value={targetListId}
                  onChange={(e) => setTargetListId(e.target.value)}
                  style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', color: 'white', padding: '12px', borderRadius: '8px', outline: 'none' }}
                >
                  <option value="">-- Sélectionner --</option>
                  {existingLists.map(list => (
                    <option key={list.id} value={list.id}>{list.name}</option>
                  ))}
                </select>
              </div>

              <div className="draft-subject">
                <label>OU Créer un nouveau dossier</label>
                <input
                  type="text"
                  placeholder="Nom du nouveau dossier (ex: Plombiers Paris)"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  disabled={targetListId !== ''}
                />
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowListModal(false)}>Annuler</button>
              <button className="btn-primary" onClick={handleAddToList} disabled={isSavingList || (!targetListId && !newListName)}>
                {isSavingList ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />}
                <span>{targetListId ? 'Ajouter' : 'Créer et Ajouter'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .page-header { margin-bottom: 32px; }
        .page-title { font-size: 32px; font-weight: 700; margin-bottom: 8px; color: var(--text-main); }
        .page-subtitle { color: var(--text-muted); font-size: 16px; }
        .search-controls { padding: 16px; margin-bottom: 40px; }
        
        .search-form-container { display: flex; flex-direction: column; gap: 16px; }
        .search-row { display: flex; align-items: center; gap: 12px; }
        
        .mode-selector { display: flex; gap: 12px; background: var(--input-bg); padding: 4px; border-radius: 10px; width: fit-content; }
        .mode-btn { display: flex; align-items: center; gap: 8px; padding: 8px 16px; border-radius: 8px; border: none; background: transparent; color: var(--text-muted); font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
        .mode-btn.active { background: var(--bg-card); color: var(--text-main); box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
        .mode-btn:hover:not(.active) { color: var(--text-main); }
        
        .filters-bar { display: flex; gap: 8px; margin-top: 4px; }
        .filter-chip { display: flex; align-items: center; gap: 6px; padding: 6px 12px; background: var(--input-bg); border: 1px solid var(--border); border-radius: 20px; font-size: 12px; color: var(--text-muted); cursor: pointer; user-select: none; transition: all 0.2s; }
        .filter-chip:hover { border-color: var(--border-active); }
        .filter-chip.active { background: var(--primary-glow); border-color: var(--primary); color: var(--primary); }
        .filter-chip input { display: none; }
        
        .no-website { color: var(--warning) !important; }

        .input-group { flex: 1; display: flex; align-items: center; gap: 12px; padding: 8px 16px; }
        .input-icon { color: var(--primary); }
        .input-wrapper { display: flex; flex-direction: column; flex: 1; }
        .input-wrapper label { font-size: 10px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 2px; }
        .input-wrapper input { background: none; border: none; color: var(--text-main); font-size: 15px; outline: none; width: 100%; }
        .input-divider { width: 1px; height: 32px; background: var(--border); }

        .pre-filters { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
        .criteria-label { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; }
        .filters-row { display: flex; gap: 8px; flex-wrap: wrap; }

        .search-btn { height: 48px; padding: 0 24px; border-radius: 12px; font-weight: 600; white-space: nowrap; margin-top: 8px; align-self: flex-end; }
        
        .results-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; position: sticky; top: 0; background: var(--bg-main); z-index: 10; padding: 16px 0; border-bottom: 1px solid var(--border); transition: background 0.3s ease; }
        .results-info { display: flex; flex-direction: column; gap: 8px; }
        .results-count { font-size: 18px; font-weight: 600; color: var(--text-main); }
        .results-actions { display: flex; gap: 12px; }
        
        .email-action { background: var(--primary); color: white; }
        .email-action:hover { opacity: 0.9; }
        
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 40px; }
        .review-modal { width: 100%; max-width: 900px; max-height: 90vh; display: flex; flex-direction: column; padding: 0; overflow: hidden; border: 1px solid var(--border); background: var(--bg-card); }
        .modal-header { padding: 24px 32px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; background: var(--input-bg); }
        .header-info h2 { font-size: 20px; font-weight: 700; margin-bottom: 4px; color: var(--text-main); }
        .header-info p { font-size: 14px; color: var(--text-muted); }
        .close-btn { background: none; border: none; color: var(--text-muted); cursor: pointer; padding: 8px; border-radius: 50%; transition: all 0.2s; }
        .close-btn:hover { background: var(--input-bg); color: var(--text-main); }
        
        .modal-content { padding: 32px; overflow-y: auto; display: flex; flex-direction: column; gap: 32px; }
        .draft-card { background: var(--glass-bg); border: 1px solid var(--border); border-radius: 12px; padding: 24px; }
        .draft-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 1px solid var(--border); padding-bottom: 12px; }
        .draft-header h3 { font-size: 16px; font-weight: 700; color: var(--primary); }
        .email-target { font-family: monospace; font-size: 12px; color: var(--text-muted); background: var(--input-bg); padding: 4px 10px; border-radius: 6px; }
        
        .draft-subject, .draft-body { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
        .draft-subject label, .draft-body label { font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); }
        .draft-subject input, .draft-body textarea { background: var(--input-bg); border: 1px solid var(--border); border-radius: 8px; color: var(--text-main); padding: 12px; font-size: 14px; outline: none; transition: border-color 0.2s; }
        .draft-subject input:focus, .draft-body textarea:focus { border-color: var(--primary); }
        .draft-body textarea { resize: none; line-height: 1.6; }
        
        .modal-footer { padding: 24px 32px; border-top: 1px solid var(--border); display: flex; justify-content: flex-end; gap: 16px; background: var(--input-bg); }
        
        @keyframes scaleUp { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .animate-scale-up { animation: scaleUp 0.3s ease-out; }

        .leads-table-container { padding: 0; overflow: hidden; background: var(--glass-bg); }
        .table-wrapper { overflow-x: auto; }
        .leads-table { width: 100%; border-collapse: collapse; text-align: left; font-size: 13px; }
        .leads-table th { padding: 14px 20px; background: var(--input-bg); border-bottom: 1px solid var(--border); font-weight: 600; color: var(--text-muted); text-transform: uppercase; font-size: 10px; letter-spacing: 0.5px; }
        .leads-table td { padding: 12px 20px; border-bottom: 1px solid var(--border); vertical-align: middle; }
        .leads-table tr:hover { background: var(--bg-card-hover); }
        .row-added { opacity: 0.7; border-left: 3px solid var(--success); }
        
        .company-name { font-weight: 600; font-size: 14px; color: var(--text-main); }
        .type-badge { padding: 3px 8px; background: var(--input-bg); border: 1px solid var(--border); border-radius: 5px; font-size: 10px; font-weight: 600; color: var(--text-muted); }
        .icon-text { display: flex; align-items: center; gap: 6px; color: var(--text-muted); }
        .link-text { display: flex; align-items: center; gap: 6px; color: var(--primary); text-decoration: none; font-weight: 500; }
        .email-cell, .phone-cell { display: flex; align-items: center; gap: 6px; font-weight: 500; color: var(--text-main); }
        
        .action-btn { width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; border-radius: 8px; cursor: pointer; transition: all 0.2s; border: none; }
        .btn-add { background: var(--primary); color: white; }
        .btn-added { background: transparent; border: 1px solid var(--success); color: var(--success); cursor: default; }

        .automation-loader { padding: 60px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 20px; }
        .loader-orbit { position: relative; display: flex; align-items: center; justify-content: center; }
        .pulsing-circle { position: absolute; width: 60px; height: 60px; border: 2px solid var(--primary); border-radius: 50%; animation: pulse 2s infinite; opacity: 0; }
        @keyframes pulse { 0% { transform: scale(0.8); opacity: 0; } 50% { opacity: 0.3; } 100% { transform: scale(1.5); opacity: 0; } }
        .step-indicator { width: 100%; max-width: 300px; }
        .current-step { display: block; font-size: 14px; font-weight: 600; color: var(--primary); margin-bottom: 8px; }
        .progress-mini-bar { height: 4px; background: var(--input-bg); border-radius: 2px; overflow: hidden; }
        .progress-mini-fill { height: 100%; background: var(--primary); transition: width 0.5s ease; }
        
        .empty-state { padding: 80px; text-align: center; display: flex; flex-direction: column; align-items: center; }
        .empty-icon { color: var(--primary); margin-bottom: 20px; opacity: 0.5; }
        .text-error { color: var(--error); }
        .text-muted { color: var(--text-muted); }
      `}</style>
    </DashboardLayout>
  );
};

export default LeadsPage;
