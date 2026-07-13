"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '../../components/layouts/MainLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../lib/apiClient';
import { Receipt, Calendar, CreditCard } from 'lucide-react';
import { Pagination } from '../../components/ui/Pagination';

interface OrderItem {
  id: string;
  qty: number;
  price: string;
  ticketType: {
    name: string;
    event: {
      title: string;
    };
  };
}

interface Order {
  id: string;
  status: 'PENDING' | 'PAID' | 'EXPIRED' | 'CANCELLED';
  totalAmount: string;
  createdAt: string;
  orderItems: OrderItem[];
}

export default function OrdersPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    async function fetchOrders() {
      setIsLoading(true);
      try {
        const res = await apiClient.get(`/api/v1/orders/my-orders?page=${page}&limit=10`);
        setOrders(res.data?.data?.data || res.data?.data || []);
        if (res.data?.data?.meta?.totalPages) {
          setTotalPages(res.data.data.meta.totalPages);
        }
      } catch (error) {
        console.error('Failed to fetch orders', error);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchOrders();
  }, [isAuthenticated, isAuthLoading, router, page]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PAID':
        return <Badge variant="success">Berhasil</Badge>;
      case 'PENDING':
        return <Badge variant="warning">Menunggu Pembayaran</Badge>;
      case 'EXPIRED':
        return <Badge variant="danger">Kedaluwarsa</Badge>;
      case 'CANCELLED':
        return <Badge variant="danger">Dibatalkan</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatCurrency = (amount: string | number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(amount));
  };

  const formatDate = (isoDate: string) => {
    return new Date(isoDate).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  if (isAuthLoading || isLoading) {
    return (
      <MainLayout>
        <Spinner fullPage />
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 1rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '2rem' }}>
          Pesanan Saya
        </h1>

        {orders.length === 0 ? (
          <EmptyState 
            title="Belum ada pesanan" 
            description="Anda belum membuat pesanan tiket apa pun."
            action={<Button onClick={() => router.push('/events')}>Cari Event</Button>}
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {orders.map((order) => {
              // Group items by event title for display
              const eventTitle = order.orderItems[0]?.ticketType.event.title || 'Event';
              
              return (
                <Card key={order.id} style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <Receipt size={16} color="var(--text-muted)" />
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>ID: {order.id.slice(0, 8).toUpperCase()}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        <Calendar size={16} />
                        <span>{formatDate(order.createdAt)}</span>
                      </div>
                    </div>
                    <div>
                      {getStatusBadge(order.status)}
                    </div>
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                      {eventTitle}
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {order.orderItems.map((item) => (
                        <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                          <span>{item.qty}x {item.ticketType.name}</span>
                          <span style={{ color: 'var(--text-muted)' }}>{formatCurrency(Number(item.price) * item.qty)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--bg-surface-hover)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                    <div>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Total Pembayaran</p>
                      <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)' }}>{formatCurrency(order.totalAmount)}</p>
                    </div>
                    
                    {order.status === 'PENDING' && (
                      <Button 
                        onClick={() => router.push(`/orders/${order.id}/payment`)}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                      >
                        <CreditCard size={18} />
                        Lanjutkan Pembayaran
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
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
  );
}
