"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { MainLayout } from '../../components/layouts/MainLayout';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/ToastProvider';
import { apiClient } from '../../lib/apiClient';
import { Eye, Trash, BarChart2 } from 'lucide-react';

interface EventData {
  id: string;
  title: string;
  status: string;
  startDate: string;
  endDate: string;
  organizer: {
    id: string;
    name: string;
  };
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();

  async function fetchEvents() {
    setIsLoading(true);
    try {
      // For now, this lists published events based on the backend API.
      const res = await apiClient.get('/api/v1/events');
      setEvents(res.data.data.items || res.data.data.data || []);
    } catch {
      showToast('Gagal memuat daftar event', 'error');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric',
    });
  };

  const handleAction = async (id: string, action: 'cancel' | 'delete') => {
    if (!window.confirm(`Anda yakin ingin ${action} event ini?`)) return;
    try {
      if (action === 'delete') {
        await apiClient.delete(`/api/v1/events/${id}`);
      } else {
        await apiClient.patch(`/api/v1/events/${id}/${action}`);
      }
      showToast(`Event berhasil di-${action}`, 'success');
      fetchEvents();
    } catch (error: unknown) {
      showToast((error as { response?: { data?: { message?: string } } }).response?.data?.message || `Gagal melakukan ${action}`, 'error');
    }
  };

  return (
    <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
      <MainLayout>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Manage Events
            </h1>
          </div>

          {isLoading ? (
            <Spinner fullPage />
          ) : (
            <Card style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color-alt)' }}>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Title</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Organizer</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Status</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Date</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((event) => (
                    <tr key={event.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '1rem' }}>
                        <p style={{ fontWeight: 600, color: 'var(--text-main)' }}>{event.title}</p>
                      </td>
                      <td style={{ padding: '1rem', color: 'var(--text-main)' }}>{event.organizer?.name}</td>
                      <td style={{ padding: '1rem' }}><Badge variant="success">Published</Badge></td>
                      <td style={{ padding: '1rem', color: 'var(--text-main)' }}>
                        {formatDate(event.startDate)} - {formatDate(event.endDate)}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <Link href={`/events/${event.id}`}>
                            <Button variant="outline" size="sm" style={{ padding: '0.25rem 0.5rem' }} title="View Public Page">
                              <Eye size={16} />
                            </Button>
                          </Link>
                          <Link href={`/organizer/events/${event.id}/sales`}>
                            <Button variant="outline" size="sm" style={{ padding: '0.25rem 0.5rem', color: 'var(--primary)' }} title="View Sales">
                              <BarChart2 size={16} />
                            </Button>
                          </Link>
                          <Button variant="outline" size="sm" onClick={() => handleAction(event.id, 'cancel')} style={{ padding: '0.25rem 0.5rem', color: 'var(--warning)' }} title="Cancel Event">
                            <Trash size={16} /> Cancel
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleAction(event.id, 'delete')} style={{ padding: '0.25rem 0.5rem', color: 'var(--danger)' }} title="Delete Event">
                            <Trash size={16} /> Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {events.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        Belum ada data event.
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
