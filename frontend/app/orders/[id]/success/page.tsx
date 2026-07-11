"use client";

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { MainLayout } from '../../../components/layouts/MainLayout';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Spinner } from '../../../components/ui/Spinner';
import { CheckCircle } from 'lucide-react';
import { apiClient } from '../../../lib/apiClient';

export default function OrderSuccessPage() {
  const { id } = useParams();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // We just verify it exists, or just delay a bit for effect
    const checkOrder = async () => {
      try {
        await apiClient.get(`/api/v1/orders/${id}`);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    checkOrder();
  }, [id]);

  if (isLoading) return <MainLayout><Spinner fullPage /></MainLayout>;

  return (
    <MainLayout>
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '4rem 1rem', textAlign: 'center' }}>
        <Card style={{ padding: '3rem 2rem' }}>
          <CheckCircle size={64} color="var(--secondary)" style={{ margin: '0 auto 1.5rem' }} />
          <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
            Pembayaran Berhasil!
          </h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
            Terima kasih, pembayaran untuk Order #{id} telah kami terima. Tiket Anda sudah aktif dan siap digunakan.
          </p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Link href="/my-tickets">
              <Button fullWidth size="lg">Lihat Tiket Saya</Button>
            </Link>
            <Link href="/events">
              <Button fullWidth variant="outline">Kembali ke Beranda</Button>
            </Link>
          </div>
        </Card>
      </div>
    </MainLayout>
  );
}
