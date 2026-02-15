"use client";

import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import {
  Shield,
  Server,
  Mail,
  User,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Save
} from 'lucide-react';

const SettingsPage = () => {
  const [provider, setProvider] = React.useState<'resend' | 'ses'>('resend');
  const [apiKey, setApiKey] = React.useState('');
  const [hasSystemKey, setHasSystemKey] = React.useState(false);

  // AWS SES State
  const [awsAccessKey, setAwsAccessKey] = React.useState('');
  const [awsSecretKey, setAwsSecretKey] = React.useState('');
  const [awsRegion, setAwsRegion] = React.useState('eu-west-3');
  const [awsFromEmail, setAwsFromEmail] = React.useState('');

  React.useEffect(() => {
    const savedProvider = localStorage.getItem('mail_provider') as 'resend' | 'ses';
    if (savedProvider) setProvider(savedProvider);

    const savedResend = localStorage.getItem('resend_api_key');
    if (savedResend) setApiKey(savedResend);

    const savedAwsAccess = localStorage.getItem('aws_access_key');
    if (savedAwsAccess) setAwsAccessKey(savedAwsAccess);

    const savedAwsSecret = localStorage.getItem('aws_secret_key');
    if (savedAwsSecret) setAwsSecretKey(savedAwsSecret);

    const savedAwsRegion = localStorage.getItem('aws_region');
    if (savedAwsRegion) setAwsRegion(savedAwsRegion);

    const savedAwsFrom = localStorage.getItem('aws_from_email');
    if (savedAwsFrom) setAwsFromEmail(savedAwsFrom);

    setHasSystemKey(true);
  }, []);

  const handleSave = () => {
    localStorage.setItem('mail_provider', provider);
    localStorage.setItem('resend_api_key', apiKey);
    localStorage.setItem('aws_access_key', awsAccessKey);
    localStorage.setItem('aws_secret_key', awsSecretKey);
    localStorage.setItem('aws_region', awsRegion);
    localStorage.setItem('aws_from_email', awsFromEmail);
    alert('Settings saved successfully!');
  };

  return (
    <DashboardLayout>
      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Configure your sending infrastructure and account preferences.</p>
        </div>
        <button className="btn-primary" onClick={handleSave}>
          <Save size={18} />
          <span>Save Changes</span>
        </button>
      </div>

      <div className="settings-grid animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="settings-main">
          {/* Deliverability Section */}
          <div className="glass-card settings-card">
            <div className="card-header">
              <Shield className="header-icon" />
              <h3>Domain Deliverability</h3>
            </div>
            <p className="card-desc">Crucial settings to ensure your emails land in the primary inbox.</p>

            <div className="dns-records">
              <div className="dns-item">
                <div className="dns-info">
                  <span className="dns-type">SPF</span>
                  <span className="dns-status valid">Valid</span>
                </div>
                <div className="dns-value">{provider === 'ses' ? 'v=spf1 include:amazonses.com ~all' : 'v=spf1 include:resend.com ~all'}</div>
              </div>

              <div className="dns-item">
                <div className="dns-info">
                  <span className="dns-type">DKIM</span>
                  <span className="dns-status valid">Valid</span>
                </div>
                <div className="dns-value">{provider === 'ses' ? 'amazonses._domainkey.techprospect.io' : 'resend._domainkey.techprospect.io'}</div>
              </div>

              <div className="dns-item">
                <div className="dns-info">
                  <span className="dns-type">DMARC</span>
                  <span className="dns-status warning">Missing</span>
                </div>
                <div className="dns-value">No DMARC record found for this domain.</div>
              </div>
            </div>

            <button className="text-btn mt-16">
              <span>View setup guide</span>
              <ExternalLink size={14} />
            </button>
          </div>

          {/* Provider Section */}
          <div className="glass-card settings-card">
            <div className="card-header">
              <Server className="header-icon" />
              <h3>Email Service Provider</h3>
            </div>

            <div className="provider-selection">
              <div
                className={`provider-option ${provider === 'resend' ? 'active' : ''}`}
                onClick={() => setProvider('resend')}
              >
                <div className="provider-logo resend"></div>
                <div className="provider-info">
                  <h4 className="font-bold">Resend</h4>
                  <p className="text-sm text-muted">Optimized for high deliverability</p>
                </div>
                {provider === 'resend' && <CheckCircle2 size={20} className="text-primary" />}
              </div>

              <div
                className={`provider-option ${provider === 'ses' ? 'active' : ''}`}
                onClick={() => setProvider('ses')}
              >
                <div className="provider-logo ses"></div>
                <div className="provider-info">
                  <h4 className="font-bold">AWS SES</h4>
                  <p className="text-sm text-muted">Industrial scale, lowest cost</p>
                </div>
                {provider === 'ses' && <CheckCircle2 size={20} className="text-primary" />}
              </div>

              <div className="provider-option disabled">
                <div className="provider-logo smtp"></div>
                <div className="provider-info">
                  <h4>Custom SMTP</h4>
                  <p className="text-sm text-muted">Coming soon...</p>
                </div>
              </div>
            </div>

            {provider === 'resend' ? (
              <div className="form-group mt-24 animate-fade-in">
                <label>API Key (Resend)</label>
                {hasSystemKey && !apiKey && (
                  <p className="text-sm text-success mb-8">✓ System API Key detected and active.</p>
                )}
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={hasSystemKey ? "Using system key..." : "re_xxxxxxxxxxxxxxxxxxxx"}
                  className="form-input"
                />
              </div>
            ) : (
              <div className="aws-fields mt-24 animate-fade-in">
                <div className="form-group">
                  <label>Access Key ID</label>
                  <input
                    type="text"
                    value={awsAccessKey}
                    onChange={(e) => setAwsAccessKey(e.target.value)}
                    placeholder="AKIA..."
                    className="form-input"
                  />
                </div>
                <div className="form-group mt-16">
                  <label>Secret Access Key</label>
                  <input
                    type="password"
                    value={awsSecretKey}
                    onChange={(e) => setAwsSecretKey(e.target.value)}
                    placeholder="Secret key"
                    className="form-input"
                  />
                </div>
                <div className="form-row mt-16">
                  <div className="form-group flex-1">
                    <label>Region</label>
                    <input
                      type="text"
                      value={awsRegion}
                      onChange={(e) => setAwsRegion(e.target.value)}
                      placeholder="eu-west-3"
                      className="form-input"
                    />
                  </div>
                  <div className="form-group flex-2">
                    <label>Verified Sender Email</label>
                    <input
                      type="email"
                      value={awsFromEmail}
                      onChange={(e) => setAwsFromEmail(e.target.value)}
                      placeholder="contact@yourdomain.com"
                      className="form-input"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="settings-side">
          <div className="glass-card profile-preview">
            <div className="avatar-large">
              <User size={40} />
            </div>
            <h3>Alpha Outreach</h3>
            <p className="text-muted">admin@reachout.io</p>
            <div className="plan-badge">Premium Plan</div>
            <div className="usage-stats">
              <div className="usage-row">
                <span>Emails Sent</span>
                <span>8,540 / 10k</span>
              </div>
              <div className="usage-bar">
                <div className="usage-fill" style={{ width: '85%' }}></div>
              </div>
            </div>
          </div>

          <div className="glass-card help-card">
            <AlertCircle className="text-warning" />
            <h4>Need better open rates?</h4>
            <p className="text-sm text-muted">Check out our guide on "Cold Email Copywriting" to double your results.</p>
            <button className="btn-secondary w-full mt-16">Read Guide</button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
        }

        .settings-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
        }

        .settings-main {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .settings-card {
          padding: 32px;
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }

        .header-icon {
          color: var(--primary);
        }

        .card-header h3 {
          font-size: 20px;
          font-weight: 700;
        }

        .card-desc {
          font-size: 14px;
          color: var(--text-muted);
          margin-bottom: 32px;
        }

        .dns-records {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .dns-item {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 16px;
        }

        .dns-info {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
        }

        .dns-type {
          font-weight: 700;
          font-size: 12px;
        }

        .dns-status {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
        }

        .dns-status.valid { color: var(--success); }
        .dns-status.warning { color: var(--warning); }

        .dns-value {
          font-family: monospace;
          font-size: 13px;
          color: var(--text-muted);
          word-break: break-all;
        }

        .provider-selection {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .provider-option {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px;
          border: 1px solid var(--border);
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .provider-option:hover {
          background: rgba(255, 255, 255, 0.03);
        }

        .provider-option.active {
          border-color: var(--primary);
          background: var(--primary-glow);
        }

        .provider-logo {
          width: 32px;
          height: 32px;
          background: var(--text-muted);
          border-radius: 8px;
        }

        .provider-info {
          flex: 1;
        }

        .provider-info h4 {
          font-size: 15px;
          font-weight: 600;
        }

        .form-group label {
          display: block;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 8px;
          color: var(--text-muted);
        }

        .form-input {
          width: 100%;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 12px 16px;
          color: var(--text-main);
        }

        .profile-preview {
          padding: 32px;
          text-align: center;
          margin-bottom: 24px;
        }

        .avatar-large {
          width: 80px;
          height: 80px;
          background: var(--primary-glow);
          color: var(--primary);
          border-radius: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
          border: 2px solid var(--primary);
        }

        .plan-badge {
          background: linear-gradient(135deg, var(--primary), var(--accent));
          color: white;
          padding: 4px 12px;
          border-radius: 99px;
          font-size: 12px;
          font-weight: 700;
          display: inline-block;
          margin-top: 12px;
        }

        .usage-stats {
          margin-top: 32px;
          text-align: left;
        }

        .usage-row {
          display: flex;
          justify-content: space-between;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 8px;
        }

        .usage-bar {
          height: 6px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 3px;
        }

        .usage-fill {
          height: 100%;
          background: var(--primary);
          border-radius: 3px;
        }

        .help-card {
          padding: 24px;
          text-align: center;
        }

        .help-card h4 {
          margin: 12px 0 8px;
        }

        .mt-16 { margin-top: 16px; }
        .mt-24 { margin-top: 24px; }
        .w-full { width: 100%; }
        .font-bold { font-weight: 700; }
        .text-sm { font-size: 14px; }
        .text-muted { color: var(--text-muted); }
        .text-primary { color: var(--primary); }
      `}</style>
    </DashboardLayout>
  );
};

export default SettingsPage;
