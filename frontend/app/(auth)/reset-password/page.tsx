"use client";

import React, { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Spinner } from '../../components/ui/Spinner';
import { useToast } from '../../components/ui/ToastProvider';
import { apiClient } from '../../lib/apiClient';
import { Lock } from 'lucide-react';
import styles from '../Auth.module.css';

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const router = useRouter();
  
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      showToast('Token reset tidak valid atau tidak ditemukan.', 'error');
      return;
    }
    if (password !== passwordConfirm) {
      showToast('Password tidak cocok!', 'error');
      return;
    }
    
    setIsLoading(true);

    try {
      await apiClient.post('/api/v1/auth/reset-password', { token, newPassword: password });
      showToast('Password berhasil direset. Silakan login.', 'success');
      router.push('/login');
    } catch (error: unknown) {
      showToast((error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Gagal mereset password.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Reset Password</h1>
          <p className={styles.subtitle}>Enter your new password below</p>
        </div>

        {!token ? (
          <div style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--danger)' }}>
            Link reset password tidak valid.
          </div>
        ) : (
          <form className={styles.form} onSubmit={handleSubmit}>
            <Input 
              label="New Password" 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              icon={<Lock size={18} />}
            />
            <Input 
              label="Confirm New Password" 
              type="password" 
              placeholder="••••••••" 
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              required
              icon={<Lock size={18} />}
            />

            <Button type="submit" fullWidth isLoading={isLoading} style={{ marginTop: '0.5rem' }}>
              Reset Password
            </Button>
          </form>
        )}

        <div className={styles.footer}>
          <Link href="/login" className={styles.link}>Back to Login</Link>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<Spinner fullPage />}>
      <ResetPasswordContent />
    </Suspense>
  );
}
