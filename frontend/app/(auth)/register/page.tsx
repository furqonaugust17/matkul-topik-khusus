"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useToast } from '../../components/ui/ToastProvider';
import { apiClient } from '../../lib/apiClient';
import { Mail, Lock, User } from 'lucide-react';
import styles from '../Auth.module.css';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== passwordConfirm) {
      showToast('Password tidak cocok!', 'error');
      return;
    }
    
    setIsLoading(true);

    try {
      await apiClient.post('/api/v1/auth/register', { name, email, password });
      showToast('Registrasi berhasil! Cek email Anda untuk verifikasi.', 'success');
      setIsSuccess(true);
    } catch (error: unknown) {
      showToast((error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Registrasi gagal. Silakan coba lagi.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className={styles.container}>
        <div className={styles.card} style={{ textAlign: 'center' }}>
          <div className={styles.header}>
            <h1 className={styles.title}>Cek Email Anda</h1>
            <p className={styles.subtitle}>Kami telah mengirimkan link verifikasi ke <strong>{email}</strong>.</p>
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
          <h1 className={styles.title}>Create Account</h1>
          <p className={styles.subtitle}>Join EventHub today</p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <Input 
            label="Name" 
            type="text" 
            placeholder="John Doe" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            icon={<User size={18} />}
          />
          <Input 
            label="Email" 
            type="email" 
            placeholder="you@example.com" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            icon={<Mail size={18} />}
          />
          <Input 
            label="Password" 
            type="password" 
            placeholder="••••••••" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            icon={<Lock size={18} />}
          />
          <Input 
            label="Confirm Password" 
            type="password" 
            placeholder="••••••••" 
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            required
            icon={<Lock size={18} />}
          />

          <Button type="submit" fullWidth isLoading={isLoading} style={{ marginTop: '0.5rem' }}>
            Register
          </Button>
        </form>

        <div className={styles.footer}>
          Already have an account? <Link href="/login" className={styles.link}>Login here</Link>
        </div>
      </div>
    </div>
  );
}
