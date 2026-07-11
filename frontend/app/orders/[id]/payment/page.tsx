"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { MainLayout } from '../../../components/layouts/MainLayout';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Spinner } from '../../../components/ui/Spinner';
import { useToast } from '../../../components/ui/ToastProvider';
import { apiClient } from '../../../lib/apiClient';
import { Clock, AlertCircle } from 'lucide-react';
import styles from './Payment.module.css';

interface OrderDetail {
  id: number;
  totalPrice: number;
  status: string;
  expiresAt: string;
}

export default function PaymentPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params;
  const { showToast } = useToast();

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);


  async function fetchOrder() {
    try {
      const res = await apiClient.get(`/api/v1/orders/${id}`);
      setOrder(res.data.data);
    } catch {
      showToast('Gagal memuat detail order', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!order || order.status !== 'PENDING') return;

    const calculateTimeLeft = () => {
      const expires = new Date(order.expiresAt).getTime();
      const now = new Date().getTime();
      const difference = Math.max(0, expires - now);
      return Math.floor(difference / 1000);
    };

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === null || prev <= 0) {
          clearInterval(timer);
          if (order.status === 'PENDING') {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            fetchOrder(); // Refetch to get updated status from backend or trigger expiration UI
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [order]);


  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSimulatePayment = async () => {
    setIsSimulating(true);
    try {
      await apiClient.post(`/api/v1/payments/${id}/simulate`, {
        status: 'SUCCESS'
      });
      showToast('Pembayaran berhasil!', 'success');
      router.push(`/orders/${id}/success`);
    } catch (error: unknown) {
      showToast((error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Gagal simulasi pembayaran', 'error');
    } finally {
      setIsSimulating(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(price);
  };

  if (isLoading) return <MainLayout><Spinner fullPage /></MainLayout>;
  if (!order) return <MainLayout><div style={{ textAlign: 'center', padding: '4rem' }}>Order tidak ditemukan</div></MainLayout>;

  return (
    <MainLayout>
      <div className={styles.container}>
        <Card className={styles.card}>
          <div className={styles.header}>
            <h1 className={styles.title}>Selesaikan Pembayaran</h1>
            <p className={styles.orderId}>Order ID: #{order.id}</p>
          </div>

          {order.status === 'PENDING' && timeLeft !== null && timeLeft > 0 ? (
            <>
              <div className={styles.timerBox}>
                <Clock className={styles.timerIcon} size={24} />
                <div>
                  <p className={styles.timerLabel}>Sisa Waktu Pembayaran</p>
                  <p className={styles.timerValue}>{formatTime(timeLeft)}</p>
                </div>
              </div>

              <div className={styles.amountBox}>
                <p className={styles.amountLabel}>Total Pembayaran</p>
                <p className={styles.amountValue}>{formatPrice(order.totalPrice)}</p>
              </div>

              <div className={styles.instructions}>
                <h3>Instruksi Pembayaran (Virtual Account)</h3>
                <p>Transfer tepat sesuai nominal ke nomor Virtual Account berikut:</p>
                <div className={styles.vaBox}>
                  880000{order.id}1234
                </div>
                <p className={styles.note}>Ini adalah simulasi. Klik tombol di bawah untuk menyimulasikan pembayaran sukses.</p>
              </div>

              <Button 
                fullWidth 
                size="lg" 
                onClick={handleSimulatePayment} 
                isLoading={isSimulating}
              >
                Simulasikan Pembayaran Sukses
              </Button>
            </>
          ) : order.status === 'PAID' ? (
            <div className={styles.statusBox}>
              <AlertCircle size={48} color="var(--secondary)" />
              <h2>Pembayaran Sudah Selesai</h2>
              <Button onClick={() => router.push(`/orders/${id}/success`)} style={{ marginTop: '1rem' }}>
                Lihat Tiket
              </Button>
            </div>
          ) : (
            <div className={styles.statusBox}>
              <AlertCircle size={48} color="var(--danger)" />
              <h2 style={{ color: 'var(--danger)' }}>Order Dibatalkan / Kedaluwarsa</h2>
              <p>Waktu pembayaran telah habis atau order dibatalkan.</p>
              <Button onClick={() => router.push('/events')} variant="outline" style={{ marginTop: '1rem' }}>
                Kembali ke Event
              </Button>
            </div>
          )}
        </Card>
      </div>
    </MainLayout>
  );
}
