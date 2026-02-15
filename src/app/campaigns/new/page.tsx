"use client";

import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import {
  ArrowLeft,
  Save,
  Send,
  Upload,
  Variable,
  Eye,
  Info,
  Loader2,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { sendEmail } from '@/app/actions/sendMail';
import { getContacts } from '@/app/actions/contacts';

const NewCampaignPage = () => {
  const [step, setStep] = useState(1);
  const [isSending, setIsSending] = useState(false);
  const [sendResult, setSendResult] = useState<{ success: boolean, message: string } | null>(null);
  const [emailBody, setEmailBody] = useState("Bonjour {{first_name}},\n\nJ'ai vu votre entreprise {{company}} et je pense que notre solution pourrait vous intéresser.");
  const [selectedContacts, setSelectedContacts] = useState<any[]>([]);
  const [availableContacts, setAvailableContacts] = useState<any[]>([]);

  React.useEffect(() => {
    const loadAvailableContacts = async () => {
      const result = await getContacts();
      if (result.success) {
        const data = result.data as any[];
        setAvailableContacts(data);
        setSelectedContacts(data.filter((c: any) => c.email));
      } else if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('contacts');
        if (stored) {
          const parsed = JSON.parse(stored);
          setAvailableContacts(parsed);
          setSelectedContacts(parsed.filter((c: any) => c.email));
        }
      }
    };
    loadAvailableContacts();
  }, [step]);

  const handleLaunch = async () => {
    const provider = (typeof window !== 'undefined' ? localStorage.getItem('mail_provider') : 'resend') as 'resend' | 'ses' || 'resend';
    const localResendKey = typeof window !== 'undefined' ? localStorage.getItem('resend_api_key') : '';

    // AWS Creds
    const awsCreds = {
      accessKeyId: typeof window !== 'undefined' ? localStorage.getItem('aws_access_key') || '' : '',
      secretAccessKey: typeof window !== 'undefined' ? localStorage.getItem('aws_secret_key') || '' : '',
      region: typeof window !== 'undefined' ? localStorage.getItem('aws_region') || 'eu-west-3' : 'eu-west-3',
    };
    const fromEmail = typeof window !== 'undefined' ? localStorage.getItem('aws_from_email') || '' : '';

    setIsSending(true);
    setSendResult(null);

    const targets = selectedContacts.length > 0 ? selectedContacts : [{ email: "test@example.com", name: "Test User", company: "Acme Corp" }];
    let successCount = 0;
    let fallbackToTest = selectedContacts.length === 0;

    for (const contact of targets) {
      const result = await sendEmail({
        to: contact.email,
        subject: "Question about {{company}}".replace('{{company}}', contact.company || 'your company'),
        body: emailBody.replace('{{first_name}}', contact.name.split(' ')[0]).replace('{{company}}', contact.company || 'your company'),
        provider: provider,
        apiKey: localResendKey || undefined,
        awsCreds: awsCreds,
        fromEmail: fromEmail,
        fromName: "Alpha Team"
      });
      if (result.success) successCount++;
    }

    if (successCount > 0) {
      setSendResult({
        success: true,
        message: `Campaign launched! Sent ${successCount} emails via ${provider.toUpperCase()}${fallbackToTest ? ' (Test Mode)' : ''}.`
      });
    } else {
      setSendResult({ success: false, message: "Failed to send emails. Check your credentials in Settings." });
    }
    setIsSending(false);
  };

  return (
    <DashboardLayout>
      <div className="page-header animate-fade-in">
        <Link href="/campaigns" className="back-link">
          <ArrowLeft size={18} />
          <span>Back to Campaigns</span>
        </Link>
        <div className="header-actions">
          <button className="btn-secondary">
            <Save size={18} />
            <span>Save Draft</span>
          </button>
          <button
            className="btn-primary"
            onClick={handleLaunch}
            disabled={isSending}
          >
            {isSending ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
            <span>{isSending ? 'Sending...' : 'Launch Campaign'}</span>
          </button>
        </div>
      </div>

      <div className="stepper animate-fade-in" style={{ animationDelay: '0.1s' }}>
        {sendResult && (
          <div className={`status-banner ${sendResult.success ? 'success' : 'error'}`}>
            {sendResult.success ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            <span>{sendResult.message}</span>
          </div>
        )}
        <div className={`step ${step >= 1 ? 'active' : ''}`} onClick={() => setStep(1)}>
          <span className="step-num">1</span>
          <span className="step-label">Design Email</span>
        </div>
        <div className="step-line"></div>
        <div className={`step ${step >= 2 ? 'active' : ''}`} onClick={() => setStep(2)}>
          <span className="step-num">2</span>
          <span className="step-label">Add Contacts</span>
        </div>
        <div className="step-line"></div>
        <div className={`step ${step >= 3 ? 'active' : ''}`} onClick={() => setStep(3)}>
          <span className="step-num">3</span>
          <span className="step-label">Set Schedule</span>
        </div>
      </div>

      <div className="form-container animate-fade-in" style={{ animationDelay: '0.2s' }}>
        {step === 1 && (
          <div className="step-content glass-card">
            <h2 className="step-title">Design your outreach email</h2>
            <div className="form-group">
              <label>Campaign Name</label>
              <input type="text" placeholder="e.g. Q1 Tech Prospecting" className="form-input" />
            </div>

            <div className="form-row">
              <div className="form-group flex-1">
                <label>Subject Line</label>
                <input type="text" placeholder="Re: Question about {{company}}" className="form-input" />
              </div>
              <div className="form-group">
                <label>From Name</label>
                <input type="text" placeholder="Alpha Team" className="form-input" />
              </div>
            </div>

            <div className="form-group">
              <div className="label-with-hint">
                <label>Email Body</label>
                <div className="hint">
                  <Variable size={14} />
                  <span>Use variables like {'{{first_name}}'} or {'{{company}}'}</span>
                </div>
              </div>
              <textarea
                className="form-textarea"
                rows={12}
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
              ></textarea>
            </div>

            <div className="preview-section">
              <div className="preview-header">
                <Eye size={18} />
                <span>Live Preview</span>
              </div>
              <div className="preview-box">
                <div className="preview-subject">
                  <strong>Subject:</strong> Re: Question about Acme Corp
                </div>
                <div className="preview-body">
                  {emailBody.replace('{{first_name}}', 'John').replace('{{company}}', 'Acme Corp')}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="step-content glass-card">
            <h2 className="step-title">Select your prospects</h2>
            <p className="step-desc">Choose from your discovered leads or upload a new CSV.</p>

            {availableContacts.length > 0 ? (
              <div className="contacts-selection">
                <div className="contacts-list">
                  {availableContacts.map((contact) => (
                    <div key={contact.id} className="contact-item">
                      <input
                        type="checkbox"
                        checked={selectedContacts.some(c => c.id === contact.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedContacts([...selectedContacts, contact]);
                          } else {
                            setSelectedContacts(selectedContacts.filter(c => c.id !== contact.id));
                          }
                        }}
                      />
                      <div className="contact-info">
                        <span className="contact-name">{contact.name}</span>
                        <span className="contact-email">{contact.email}</span>
                      </div>
                      <span className="contact-badge">{contact.type}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="upload-zone">
                <Upload size={48} className="upload-icon" />
                <h3>No contacts found</h3>
                <p>Go to Lead Finder to discover prospects or upload a CSV file.</p>
                <input type="file" className="hidden-file-input" />
              </div>
            )}

            <div className="import-tips">
              <div className="tip-item">
                <Info size={16} />
                <span>{selectedContacts.length} contacts selected for this campaign.</span>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="step-content glass-card">
            <h2 className="step-title">Configure Delivery</h2>

            <div className="delivery-settings">
              <div className="form-group">
                <label>Sending Throttling</label>
                <select className="form-input">
                  <option>Natural (1 email every 90-180 seconds)</option>
                  <option>Fast (1 email every 10 seconds)</option>
                  <option>Blast (All at once - Not recommended)</option>
                </select>
                <p className="input-hint">Natural sending reduces the risk of landing in spam filters.</p>
              </div>

              <div className="form-group">
                <label>Start Sending On</label>
                <input type="date" className="form-input" />
              </div>

              <div className="form-group">
                <label>Schedule Window</label>
                <div className="schedule-days">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                    <div key={day} className={`day-pill ${day !== 'Sat' && day !== 'Sun' ? 'selected' : ''}`}>
                      {day}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 40px;
        }

        .status-banner {
          position: fixed;
          top: 100px;
          right: 40px;
          padding: 16px 24px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          gap: 12px;
          font-weight: 600;
          z-index: 100;
          animation: slideIn 0.3s ease forwards;
        }

        .status-banner.success {
          background: var(--success);
          color: white;
          box-shadow: 0 10px 20px rgba(16, 185, 129, 0.2);
        }

        .status-banner.error {
          background: var(--error);
          color: white;
          box-shadow: 0 10px 20px rgba(239, 68, 68, 0.2);
        }

        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }

        .back-link {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--text-muted);
          font-weight: 500;
          transition: color 0.2s ease;
        }

        .back-link:hover {
          color: var(--text-main);
        }

        .header-actions {
          display: flex;
          gap: 16px;
        }

        .header-actions button {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .stepper {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
          margin-bottom: 40px;
        }

        .step {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          opacity: 0.5;
          transition: opacity 0.3s ease;
        }

        .step.active {
          opacity: 1;
        }

        .step-num {
          width: 32px;
          height: 32px;
          background: var(--bg-card);
          border: 2px solid var(--border);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 14px;
        }

        .step.active .step-num {
          border-color: var(--primary);
          color: var(--primary);
          box-shadow: 0 0 10px var(--primary-glow);
        }

        .step-label {
          font-weight: 600;
          font-size: 15px;
        }

        .step-line {
          width: 60px;
          height: 2px;
          background: var(--border);
        }

        .form-container {
          max-width: 800px;
          margin: 0 auto;
        }

        .step-content {
          padding: 40px;
        }

        .step-title {
          font-size: 24px;
          font-weight: 700;
          margin-bottom: 32px;
        }

        .step-desc {
          color: var(--text-muted);
          margin-bottom: 32px;
          margin-top: -20px;
        }

        .form-group {
          margin-bottom: 24px;
        }

        .flex-1 { flex: 1; }

        .form-row {
          display: flex;
          gap: 20px;
        }

        label {
          display: block;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 8px;
          color: var(--text-muted);
        }

        .form-input, .form-textarea {
          width: 100%;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 12px 16px;
          color: var(--text-main);
          font-size: 15px;
          transition: border-color 0.2s ease;
        }

        .form-input:focus, .form-textarea:focus {
          border-color: var(--primary);
          outline: none;
        }

        .label-with-hint {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .hint {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          color: var(--primary);
          background: var(--primary-glow);
          padding: 4px 8px;
          border-radius: 6px;
          margin-bottom: 8px;
        }

        .preview-section {
          margin-top: 32px;
          border-top: 1px solid var(--border);
          padding-top: 32px;
        }

        .preview-header {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
          color: var(--text-muted);
          margin-bottom: 16px;
        }

        .preview-box {
          background: white;
          color: #333;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }

        .preview-subject {
          border-bottom: 1px solid #eee;
          padding-bottom: 12px;
          margin-bottom: 16px;
          font-size: 14px;
        }

        .preview-body {
          font-size: 14px;
          line-height: 1.6;
          white-space: pre-wrap;
        }

        .upload-zone {
          border: 2px dashed var(--border);
          border-radius: 20px;
          padding: 60px 20px;
          text-align: center;
          background: rgba(255, 255, 255, 0.02);
          cursor: pointer;
          transition: all 0.2s ease;
          position: relative;
        }

        .upload-zone:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: var(--primary);
        }

        .upload-icon {
          color: var(--primary);
          margin-bottom: 20px;
          opacity: 0.8;
        }

        .hidden-file-input {
          position: absolute;
          top: 0; left: 0; width: 100%; height: 100%;
          opacity: 0;
          cursor: pointer;
        }

        .import-tips {
          margin-top: 24px;
          background: rgba(99, 102, 241, 0.05);
          padding: 16px;
          border-radius: 12px;
          border: 1px solid var(--primary-glow);
        }

        .tip-item {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 14px;
          color: var(--text-muted);
        }

        .manual-import {
          margin-top: 24px;
          text-align: center;
        }

        .schedule-days {
          display: flex;
          gap: 10px;
        }

        .day-pill {
          padding: 8px 16px;
          border-radius: 10px;
          background: var(--bg-card);
          border: 1px solid var(--border);
          font-size: 14px;
          font-weight: 600;
          color: var(--text-muted);
          cursor: pointer;
        }

        .day-pill.selected {
          background: var(--primary);
          color: white;
          border-color: var(--primary);
        }

        .input-hint {
          font-size: 12px;
          color: var(--text-muted);
          margin-top: 8px;
        }

        .contacts-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          max-height: 400px;
          overflow-y: auto;
          margin-bottom: 24px;
          padding-right: 8px;
        }

        .contacts-list::-webkit-scrollbar {
          width: 6px;
        }

        .contacts-list::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 10px;
        }

        .contact-item {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 12px 16px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border);
          border-radius: 12px;
          transition: all 0.2s;
        }

        .contact-item:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: var(--primary-glow);
        }

        .contact-item input[type="checkbox"] {
          width: 18px;
          height: 18px;
          accent-color: var(--primary);
        }

        .contact-info {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .contact-name {
          font-weight: 600;
          font-size: 14px;
        }

        .contact-email {
          font-size: 12px;
          color: var(--text-muted);
        }

        .contact-badge {
          font-size: 10px;
          padding: 4px 8px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 6px;
          color: var(--text-muted);
        }
      `}</style>
    </DashboardLayout>
  );
};

export default NewCampaignPage;
