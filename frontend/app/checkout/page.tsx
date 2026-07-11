"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '../components/layouts/MainLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/ToastProvider';
import { apiClient } from '../lib/apiClient';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { Ticket, CreditCard } from 'lucide-react';
import styles from './Checkout.module.css';

interface CheckoutItem {
  ticketTypeId: number;
  name: string;
  price: number;
  quantity: number;
}

interface CheckoutData {
  eventId: number;
  eventTitle: string;
  tickets: CheckoutItem[];
}

export default function CheckoutPage() {
  const router = useRouter();
  const { showToast } = useToast();
  
  const [data, setData] = useState<CheckoutData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const storedData = sessionStorage.getItem('checkoutData');
    if (storedData) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setData(JSON.parse(storedData));
    } else {
      showToast('Tidak ada tiket yang dipilih.', 'error');
      router.push('/events');
    }
  }, [router, showToast]);

  const handlePay = async () => {
    if (!data) return;
    setIsLoading(true);

    try {
      const payload = {
        eventId: data.eventId,
        tickets: data.tickets.map(t => ({
          ticketTypeId: t.ticketTypeId,
          quantity: t.quantity
        }))
      };

      const res = await apiClient.post('/api/v1/orders/checkout', payload);
      // Backend returns order, we redirect to payment
      const orderId = res.data.data.id;
      
      // Clear session storage since order is created
      sessionStorage.removeItem('checkoutData');
      
      showToast('Order berhasil dibuat! Silakan selesaikan pembayaran.', 'success');
      router.push(`/orders/${orderId}/payment`);

    } catch (error: unknown) {
      showToast((error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Gagal membuat order', 'error');
      setIsLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(price);
  };

  if (!data) return null;

  const subtotal = data.tickets.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  // Add some dummy fee if needed, or just total = subtotal
  const adminFee = 0; // or 5000
  const total = subtotal + adminFee;

  return (
    <ProtectedRoute>
      <MainLayout>
        <div className={styles.container}>
          <h1 className={styles.pageTitle}>Review Order Anda</h1>
          
          <div className={styles.grid}>
            <div className={styles.mainContent}>
              <Card className={styles.card}>
                <h2 className={styles.sectionTitle}>
                  <Ticket size={20} className={styles.icon} />
                  Detail Tiket
                </h2>
                
                <div className={styles.eventInfo}>
                  <p className={styles.eventLabel}>Event</p>
                  <p className={styles.eventTitle}>{data.eventTitle}</p>
                </div>
                
                <div className={styles.ticketList}>
                  {data.tickets.map(item => (
                    <div key={item.ticketTypeId} className={styles.ticketItem}>
                      <div>
                        <p className={styles.ticketName}>{item.name}</p>
                        <p className={styles.ticketQty}>{item.quantity}x @ {formatPrice(item.price)}</p>
                      </div>
                      <div className={styles.ticketSubtotal}>
                        {formatPrice(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className={styles.card} style={{ marginTop: '2rem' }}>
                <h2 className={styles.sectionTitle}>
                  <CreditCard size={20} className={styles.icon} />
                  Metode Pembayaran
                </h2>
                <div className={styles.paymentMethod}>
                  <div className={styles.paymentDummy}>
                    <input type="radio" checked readOnly />
                    <label>Virtual Account (Dummy)</label>
                  </div>
                  <p className={styles.paymentNote}>Pembayaran akan disimulasikan di halaman berikutnya.</p>
                </div>
              </Card>
            </div>

            <div className={styles.sidebar}>
              <Card className={styles.summaryCard}>
                <h2 className={styles.sectionTitle}>Ringkasan Harga</h2>
                
                <div className={styles.summaryItem}>
                  <span>Subtotal Tiket</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {adminFee > 0 && (
                  <div className={styles.summaryItem}>
                    <span>Biaya Layanan</span>
                    <span>{formatPrice(adminFee)}</span>
                  </div>
                )}
                
                <div className={styles.totalRow}>
                  <span>Total Bayar</span>
                  <span className={styles.totalAmount}>{formatPrice(total)}</span>
                </div>
                
                <Button 
                  fullWidth 
                  size="lg" 
                  onClick={handlePay} 
                  isLoading={isLoading}
                  className={styles.payBtn}
                >
                  Bayar Sekarang
                </Button>
                
                <p className={styles.termsNote}>
                  Dengan menekan tombol Bayar Sekarang, Anda menyetujui Syarat & Ketentuan EventHub.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </MainLayout>
    </ProtectedRoute>
  );
}
