"use client";

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../components/layouts/DashboardLayout';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import { Card } from '../../components/ui/Card';
import { Spinner } from '../../components/ui/Spinner';
import { useToast } from '../../components/ui/ToastProvider';
import { apiClient } from '../../lib/apiClient';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

interface AdminSummary {
  totalEvents: number;
  activeEvents: number;
  totalTicketsSold: number;
  totalRevenue: number;
  totalOrders: number;
  totalUsers: number;
  ordersByStatus: {
    PENDING: number;
    PAID: number;
    EXPIRED: number;
    CANCELLED: number;
  };
}

const COLORS = ['#6c5ce7', '#00b894', '#d63031', '#636e72'];

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchSummary() {
      try {
        const res = await apiClient.get('/api/v1/dashboard/summary');
        setSummary(res.data.data);
      } catch {
        showToast('Gagal memuat data summary dashboard', 'error');
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(price);
  };

  const getPieData = () => {
    if (!summary) return [];
    return [
      { name: 'Pending', value: summary.ordersByStatus.PENDING },
      { name: 'Paid', value: summary.ordersByStatus.PAID },
      { name: 'Expired', value: summary.ordersByStatus.EXPIRED },
      { name: 'Cancelled', value: summary.ordersByStatus.CANCELLED },
    ].filter(item => item.value > 0);
  };

  return (
    <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
      <DashboardLayout>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '2rem' }}>
            Admin Dashboard Overview
          </h1>

          {isLoading ? (
            <Spinner fullPage />
          ) : summary ? (
            <>
              {/* Summary Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <Card style={{ padding: '1.5rem', borderLeft: '4px solid var(--primary)' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600 }}>TOTAL USERS</p>
                  <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.5rem' }}>
                    {summary.totalUsers}
                  </p>
                </Card>
                <Card style={{ padding: '1.5rem', borderLeft: '4px solid #0984e3' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600 }}>EVENTS (ACTIVE/TOTAL)</p>
                  <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.5rem' }}>
                    {summary.activeEvents} / {summary.totalEvents}
                  </p>
                </Card>
                <Card style={{ padding: '1.5rem', borderLeft: '4px solid var(--success)' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600 }}>TOTAL TICKETS SOLD</p>
                  <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.5rem' }}>
                    {summary.totalTicketsSold}
                  </p>
                </Card>
                <Card style={{ padding: '1.5rem', borderLeft: '4px solid #e84393' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600 }}>TOTAL REVENUE</p>
                  <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)', marginTop: '0.5rem' }}>
                    {formatPrice(summary.totalRevenue)}
                  </p>
                </Card>
              </div>

              {/* Charts Section */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                <Card style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '1.5rem' }}>Order Status Distribution</h3>
                  <div style={{ height: '300px', width: '100%' }}>
                    {summary.totalOrders > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={getPieData()}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            fill="#8884d8"
                            paddingAngle={5}
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                          >
                            {getPieData().map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ backgroundColor: 'var(--surface-color)', borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
                            itemStyle={{ color: 'var(--text-main)' }}
                          />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '4rem' }}>Belum ada data pesanan.</p>
                    )}
                  </div>
                </Card>
              </div>
            </>
          ) : (
            <p>Data tidak ditemukan.</p>
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
