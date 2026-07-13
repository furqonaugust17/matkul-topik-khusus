"use client";

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { MainLayout } from '../../../../components/layouts/MainLayout';
import { ProtectedRoute } from '../../../../components/auth/ProtectedRoute';
import { Card } from '../../../../components/ui/Card';
import { Spinner } from '../../../../components/ui/Spinner';
import { Button } from '../../../../components/ui/Button';
import { useToast } from '../../../../components/ui/ToastProvider';
import { apiClient } from '../../../../lib/apiClient';
import { Download } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

interface TicketTypeSales {
  name: string;
  price: number;
  stockTotal: number;
  stockSold: number;
  stockAvailable: number;
  revenue: number;
  checkedInCount: number;
  notCheckedInCount: number;
  forfeitedCount: number;
}

interface EventSales {
  eventId: string;
  eventTitle: string;
  ticketTypes: TicketTypeSales[];
  totalRevenue: number;
  totalTicketsSold: number;
  orderCount: number;
}

interface DailySales {
  period: string;
  ticketsSold: number;
  revenue: number;
  orderCount: number;
}

export default function SalesReportPage() {
  const { id } = useParams();
  const [salesData, setSalesData] = useState<EventSales | null>(null);
  const [dailySales, setDailySales] = useState<DailySales[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchSales() {
      try {
        const [reportRes, dailyRes] = await Promise.all([
          apiClient.get(`/api/v1/dashboard/sales/events/${id}`),
          apiClient.get(`/api/v1/dashboard/sales`, {
            params: {
              eventId: id,
              dateFrom: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString(),
              dateTo: new Date().toISOString(),
              groupBy: 'day'
            }
          })
        ]);
        setSalesData(reportRes.data.data);
        setDailySales(dailyRes.data.data);
      } catch {
        showToast('Gagal memuat laporan penjualan', 'error');
      } finally {
        setIsLoading(false);
      }
    }
    
    if (id) {
      fetchSales();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(price);
  };

  const handleExportCSV = async () => {
    try {
      const dateFrom = new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString();
      const dateTo = new Date().toISOString();
      
      const response = await apiClient.get('/api/v1/dashboard/sales/export', {
        params: { eventId: id, dateFrom, dateTo },
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `sales-report-${id}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      showToast('Gagal export CSV', 'error');
    }
  };

  return (
    <ProtectedRoute allowedRoles={['ORGANIZER']}>
      <MainLayout>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
          {isLoading ? (
            <Spinner fullPage />
          ) : salesData ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                  <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    Sales Report
                  </h1>
                  <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>{salesData.eventTitle}</p>
                </div>
                <Button onClick={handleExportCSV} variant="outline">
                  <Download size={18} style={{ marginRight: '0.5rem' }} />
                  Export CSV
                </Button>
              </div>

              {/* Summary Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <Card style={{ padding: '1.5rem' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600 }}>TOTAL REVENUE</p>
                  <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary)', marginTop: '0.5rem' }}>
                    {formatPrice(salesData.totalRevenue)}
                  </p>
                </Card>
                <Card style={{ padding: '1.5rem' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600 }}>TICKETS SOLD</p>
                  <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.5rem' }}>
                    {salesData.totalTicketsSold}
                  </p>
                </Card>
                <Card style={{ padding: '1.5rem' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600 }}>TOTAL ORDERS</p>
                  <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.5rem' }}>
                    {salesData.orderCount}
                  </p>
                </Card>
              </div>

              {/* Chart */}
              <Card style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '1.5rem' }}>Daily Sales (Last 30 Days)</h3>
                <div style={{ height: '300px', width: '100%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailySales} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                      <XAxis dataKey="period" stroke="#888" tick={{ fill: '#888' }} />
                      <YAxis yAxisId="left" stroke="#6c5ce7" tick={{ fill: '#888' }} />
                      <YAxis yAxisId="right" orientation="right" stroke="#00b894" tick={{ fill: '#888' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--surface-color)', borderColor: 'var(--border-color)', color: 'var(--text-main)' }}
                        itemStyle={{ color: 'var(--text-main)' }}
                      />
                      <Legend />
                      <Line yAxisId="left" type="monotone" dataKey="revenue" name="Revenue (Rp)" stroke="#6c5ce7" activeDot={{ r: 8 }} />
                      <Line yAxisId="right" type="monotone" dataKey="ticketsSold" name="Tickets Sold" stroke="#00b894" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* Breakdown Table */}
              <Card style={{ padding: '1.5rem', overflowX: 'auto' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '1rem' }}>Breakdown per Ticket Type</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Ticket Name</th>
                      <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Price</th>
                      <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Sold / Total</th>
                      <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Available</th>
                      <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Checked In</th>
                      <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Belum Check In</th>
                      <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Hangus</th>
                      <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {salesData.ticketTypes.map((tt, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '1rem', color: 'var(--text-main)' }}>{tt.name}</td>
                        <td style={{ padding: '1rem', color: 'var(--text-main)' }}>{formatPrice(tt.price)}</td>
                        <td style={{ padding: '1rem', color: 'var(--text-main)' }}>{tt.stockSold} / {tt.stockTotal}</td>
                        <td style={{ padding: '1rem', color: 'var(--text-main)' }}>{tt.stockAvailable}</td>
                        <td style={{ padding: '1rem', color: 'var(--success)', fontWeight: 600 }}>{tt.checkedInCount}</td>
                        <td style={{ padding: '1rem', color: 'var(--warning)', fontWeight: 600 }}>{tt.notCheckedInCount}</td>
                        <td style={{ padding: '1rem', color: 'var(--danger)', fontWeight: 600 }}>{tt.forfeitedCount}</td>
                        <td style={{ padding: '1rem', color: 'var(--primary)', fontWeight: 600 }}>{formatPrice(tt.revenue)}</td>
                      </tr>
                    ))}
                    {salesData.ticketTypes.length === 0 && (
                      <tr>
                        <td colSpan={8} style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>Belum ada data tiket</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </Card>
            </>
          ) : (
            <p>Data tidak ditemukan.</p>
          )}
        </div>
      </MainLayout>
    </ProtectedRoute>
  );
}
