"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useToast } from '../../components/ui/ToastProvider';
import { apiClient } from '../../lib/apiClient';
import { Mail } from 'lucide-react';
import styles from '../Auth.module.css';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await apiClient.post('/api/v1/auth/forgot-password', { email });
      setIsSuccess(true);
      showToast('Jika email terdaftar, link reset akan dikirim.', 'success');
    } catch (error: unknown) {
      // For security, usually we show success anyway, but we can show error if we want
      showToast((error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Gagal mengirim permintaan reset.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className={styles.container}>
        <div className={styles.card} style={{ textAlign: 'center' }}>
          <div className={styles.header}>
            <h1 className={styles.title}>Email Terkirim</h1>
            <p className={styles.subtitle}>Jika <strong>{email}</strong> terdaftar di sistem kami, link reset password telah dikirim ke email tersebut.</p>
          </div>
          <Link href="/login">
            <Button fullWidth>Kembali ke Login</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Forgot Password</h1>
          <p className={styles.subtitle}>Enter your email to receive a reset link</p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <Input 
            label="Email" 
            type="email" 
            placeholder="you@example.com" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            icon={<Mail size={18} />}
          />

          <Button type="submit" fullWidth isLoading={isLoading} style={{ marginTop: '0.5rem' }}>
            Send Reset Link
          </Button>
        </form>

        <div className={styles.footer}>
          Remember your password? <Link href="/login" className={styles.link}>Login here</Link>
        </div>
      </div>
    </div>
  );
}
