"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { MainLayout } from '../../components/layouts/MainLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import { useToast } from '../../components/ui/ToastProvider';
import { apiClient } from '../../lib/apiClient';
import { Pagination } from '../../components/ui/Pagination';

interface Order {
  id: number;
  totalPrice: number;
  status: string;
  createdAt: string;
  event: {
    title: string;
    startDate: string;
  };
}

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchOrders() {
      setIsLoading(true);
      try {
        const res = await apiClient.get(`/api/v1/orders/my-orders?page=${page}&limit=10`);
        setOrders(res.data.data.data || res.data.data || []);
        if (res.data.data?.meta?.totalPages) {
          setTotalPages(res.data.data.meta.totalPages);
        }
      } catch {
        showToast('Gagal memuat riwayat pesanan', 'error');
      } finally {
        setIsLoading(false);
      }
    }

    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(price);
  };

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PAID': return <Badge variant="success">Sukses</Badge>;
      case 'PENDING': return <Badge variant="warning">Menunggu Pembayaran</Badge>;
      case 'EXPIRED': return <Badge variant="danger">Kedaluwarsa</Badge>;
      case 'CANCELLED': return <Badge variant="secondary">Dibatalkan</Badge>;
      default: return <Badge variant="info">{status}</Badge>;
    }
  };

  return (
    <ProtectedRoute allowedRoles={['CUSTOMER', 'ORGANIZER']}>
      <MainLayout>
        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem 1rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '2rem', color: 'var(--text-main)' }}>
            Riwayat Pesanan
          </h1>

          {isLoading ? (
            <Spinner fullPage />
          ) : orders.length === 0 ? (
            <EmptyState 
              title="Belum ada pesanan" 
              description="Anda belum melakukan pemesanan tiket."
              action={<Link href="/events"><Button>Cari Event</Button></Link>}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {orders.map((order) => (
                <Card key={order.id} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                    <div>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Order ID: #{order.id} • {formatDate(order.createdAt)}</p>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginTop: '0.25rem', color: 'var(--text-main)' }}>
                        {order.event.title}
                      </h3>
                    </div>
                    <div>{getStatusBadge(order.status)}</div>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Total Pembayaran</p>
                      <p style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--primary)' }}>{formatPrice(order.totalPrice)}</p>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      {order.status === 'PENDING' && (
                        <Link href={`/orders/${order.id}/payment`}>
                          <Button>Bayar Sekarang</Button>
                        </Link>
                      )}
                      {order.status === 'PAID' && (
                        <Link href="/my-tickets">
                          <Button variant="outline">Lihat Tiket</Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {!isLoading && orders.length > 0 && (
            <Pagination 
              currentPage={page} 
              totalPages={totalPages} 
              onPageChange={setPage} 
            />
          )}
        </div>
      </MainLayout>
    </ProtectedRoute>
  );
}
