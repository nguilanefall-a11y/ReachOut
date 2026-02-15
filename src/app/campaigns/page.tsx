"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Loader2 } from 'lucide-react';

const CampaignsPage = () => {
  const router = useRouter();

  useEffect(() => {
    router.push('/lists');
  }, [router]);

  return (
    <DashboardLayout>
      <div style={{ height: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
        <Loader2 size={48} className="animate-spin text-primary" />
        <p className="text-muted">Redirection vers vos listes...</p>
      </div>
    </DashboardLayout>
  );
};

export default CampaignsPage;
