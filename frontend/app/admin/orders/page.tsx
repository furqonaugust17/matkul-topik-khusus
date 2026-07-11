"use client";

import React, { useEffect, useState } from 'react';

import { MainLayout } from '../../components/layouts/MainLayout';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';

import { useToast } from '../../components/ui/ToastProvider';
import { apiClient } from '../../lib/apiClient';


interface OrderItem {
  qty: number;
  price: number;
  ticketType: {
    name: string;
    event: { title: string };
  };
}

interface Order {
  id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  user: {
    name: string;
    email: string;
  };
  orderItems: OrderItem[];
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await apiClient.get('/api/v1/orders');
        setOrders(res.data.data.items || []);
      } catch {
        showToast('Gagal memuat daftar pesanan', 'error');
      } finally {
        setIsLoading(false);
      }
    }
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(price);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PAID': return <Badge variant="success">Paid</Badge>;
      case 'PENDING': return <Badge variant="warning">Pending</Badge>;
      case 'CANCELLED': return <Badge variant="danger">Cancelled</Badge>;
      case 'EXPIRED': return <Badge variant="secondary">Expired</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  return (
    <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
      <MainLayout>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Manage Orders
            </h1>
          </div>

          {isLoading ? (
            <Spinner fullPage />
          ) : (
            <Card style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color-alt)' }}>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Order ID / Date</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Customer</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Event & Ticket</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Amount</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => {
                    const firstItem = order.orderItems?.[0];
                    return (
                      <tr key={order.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '1rem' }}>
                          <p style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.875rem' }}>{order.id.split('-')[0]}...</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formatDate(order.createdAt)}</p>
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <p style={{ fontWeight: 600, color: 'var(--text-main)' }}>{order.user.name}</p>
                          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{order.user.email}</p>
                        </td>
                        <td style={{ padding: '1rem', color: 'var(--text-main)' }}>
                          {firstItem ? (
                            <>
                              <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{firstItem.ticketType.event.title}</p>
                              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                {firstItem.qty}x {firstItem.ticketType.name} 
                                {order.orderItems.length > 1 && ` (+${order.orderItems.length - 1} more)`}
                              </p>
                            </>
                          ) : '-'}
                        </td>
                        <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--primary)' }}>
                          {formatPrice(order.totalAmount)}
                        </td>
                        <td style={{ padding: '1rem' }}>{getStatusBadge(order.status)}</td>
                      </tr>
                    );
                  })}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        Belum ada data pesanan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </Card>
          )}
        </div>
      </MainLayout>
    </ProtectedRoute>
  );
}
