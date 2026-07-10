"use client";

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { apiClient } from '../../lib/apiClient';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';
import { CheckCircle, XCircle } from 'lucide-react';
import styles from '../Auth.module.css';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const router = useRouter();
  
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Memverifikasi email Anda...');

  useEffect(() => {
    if (!token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatus('error');
      setMessage('Token verifikasi tidak valid atau tidak ditemukan.');
      return;
    }

    const verifyEmail = async () => {
      try {
        await apiClient.post('/api/v1/auth/verify-email', { token });
        setStatus('success');
        setMessage('Email Anda berhasil diverifikasi!');
      } catch (error: unknown) {
        setStatus('error');
        setMessage((error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Gagal memverifikasi email.');
      }
    };

    verifyEmail();
  }, [token]);

  return (
    <div className={styles.container}>
      <div className={styles.card} style={{ textAlign: 'center' }}>
        {status === 'loading' && (
          <div style={{ padding: '2rem 0' }}>
            <Spinner />
            <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>{message}</p>
          </div>
        )}
        
        {status === 'success' && (
          <div>
            <CheckCircle size={48} color="var(--secondary)" style={{ margin: '0 auto 1rem' }} />
            <h1 className={styles.title}>Berhasil!</h1>
            <p className={styles.subtitle} style={{ marginBottom: '2rem' }}>{message}</p>
            <Button onClick={() => router.push('/login')} fullWidth>
              Lanjut ke Login
            </Button>
          </div>
        )}

        {status === 'error' && (
          <div>
            <XCircle size={48} color="var(--danger)" style={{ margin: '0 auto 1rem' }} />
            <h1 className={styles.title} style={{ color: 'var(--danger)' }}>Verifikasi Gagal</h1>
            <p className={styles.subtitle} style={{ marginBottom: '2rem' }}>{message}</p>
            <Button onClick={() => router.push('/login')} variant="outline" fullWidth>
              Kembali ke Login
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<Spinner fullPage />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
