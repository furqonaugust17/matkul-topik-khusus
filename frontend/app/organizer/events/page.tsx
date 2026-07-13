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
import { Edit, BarChart2, Eye, Plus, CheckSquare, Trash } from 'lucide-react';
import { Pagination } from '../../components/ui/Pagination';

interface Event {
  id: string;
  title: string;
  status: string;
  startDate: string;
  endDate: string;
  ticketTypes?: { stockTotal: number; stockAvailable: number }[];
}

export default function OrganizerEventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset page on new search
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  async function fetchEvents() {
    setIsLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(debouncedSearch && { search: debouncedSearch })
      });
      const res = await apiClient.get(`/api/v1/events/my-events?${queryParams.toString()}`);
      setEvents(res.data.data.data || res.data.data || []);
      if (res.data.data?.meta?.totalPages) {
        setTotalPages(res.data.data.meta.totalPages);
      } else {
        setTotalPages(1);
      }
    } catch {
      showToast('Gagal memuat event Anda', 'error');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, debouncedSearch]);

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric',
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PUBLISHED': return <Badge variant="success">Published</Badge>;
      case 'DRAFT': return <Badge variant="secondary">Draft</Badge>;
      case 'CANCELLED': return <Badge variant="danger">Cancelled</Badge>;
      case 'COMPLETED': return <Badge variant="info">Completed</Badge>;
      default: return <Badge variant="primary">{status}</Badge>;
    }
  };

  const handleAction = async (id: string, action: 'publish' | 'cancel' | 'delete') => {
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
    <ProtectedRoute allowedRoles={['ORGANIZER']}>
      <MainLayout>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)' }}>
              My Events
            </h1>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <input 
                type="text" 
                placeholder="Cari event..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ 
                  padding: '0.5rem 1rem', 
                  borderRadius: 'var(--radius-md)', 
                  border: '1px solid var(--border-color)', 
                  backgroundColor: 'var(--bg-surface)', 
                  color: 'var(--text-main)',
                  minWidth: '250px'
                }}
              />
              <Link href="/organizer/events/create">
                <Button>
                  <Plus size={18} style={{ marginRight: '0.5rem' }} />
                  Buat Event
                </Button>
              </Link>
            </div>
          </div>

          {isLoading ? (
            <Spinner fullPage />
          ) : events.length === 0 ? (
            <EmptyState 
              title="Belum ada event" 
              description="Mulai buat event pertama Anda sekarang."
              action={<Link href="/organizer/events/create"><Button>Buat Event</Button></Link>}
            />
          ) : (
            <Card style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color-alt)' }}>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Title</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Status</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Date</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Metrics</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((event) => (
                    <tr key={event.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '1rem' }}>
                        <p style={{ fontWeight: 600, color: 'var(--text-main)' }}>{event.title}</p>
                      </td>
                      <td style={{ padding: '1rem' }}>{getStatusBadge(event.status)}</td>
                      <td style={{ padding: '1rem', color: 'var(--text-main)' }}>
                        {formatDate(event.startDate)} - {formatDate(event.endDate)}
                      </td>
                      <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                        Tickets: {event.ticketTypes?.reduce((sum: number, t: any) => sum + t.stockTotal, 0) || 0} <br />
                        Terjual: {event.ticketTypes?.reduce((sum: number, t: any) => sum + (t.stockTotal - t.stockAvailable), 0) || 0}
                      </td>
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <Link href={`/events/${event.id}`}>
                            <Button variant="outline" size="sm" style={{ padding: '0.25rem 0.5rem' }} title="View Public Page">
                              <Eye size={16} />
                            </Button>
                          </Link>
                          <Link href={`/organizer/events/${event.id}/edit`}>
                            <Button variant="outline" size="sm" style={{ padding: '0.25rem 0.5rem' }} title="Edit Event">
                              <Edit size={16} />
                            </Button>
                          </Link>
                          <Link href={`/organizer/events/${event.id}/sales`}>
                            <Button variant="outline" size="sm" style={{ padding: '0.25rem 0.5rem', color: 'var(--primary)' }} title="Sales Report">
                              <BarChart2 size={16} />
                            </Button>
                          </Link>
                          <Link href={`/organizer/events/${event.id}/check-in`}>
                            <Button variant="outline" size="sm" style={{ padding: '0.25rem 0.5rem', color: 'var(--success)' }} title="Check-in Scanner">
                              <CheckSquare size={16} />
                            </Button>
                          </Link>
                          {event.status === 'DRAFT' && (
                            <>
                              <Button variant="outline" size="sm" onClick={() => handleAction(event.id, 'publish')} style={{ padding: '0.25rem 0.5rem' }} title="Publish">
                                Publish
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => handleAction(event.id, 'delete')} style={{ padding: '0.25rem 0.5rem', color: 'var(--danger)' }} title="Delete">
                                <Trash size={16} />
                              </Button>
                            </>
                          )}
                          {event.status === 'PUBLISHED' && (
                            <Button variant="outline" size="sm" onClick={() => handleAction(event.id, 'cancel')} style={{ padding: '0.25rem 0.5rem', color: 'var(--danger)' }} title="Cancel Event">
                              Cancel
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}

          {!isLoading && events.length > 0 && (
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
