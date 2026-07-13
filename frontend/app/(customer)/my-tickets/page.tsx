"use client";

import React, { useEffect, useState } from 'react';
import { MainLayout } from '../../components/layouts/MainLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import { useToast } from '../../components/ui/ToastProvider';
import { apiClient } from '../../lib/apiClient';
import { QRCodeSVG } from 'qrcode.react';
import { Calendar, Ticket as TicketIcon } from 'lucide-react';
import { Pagination } from '../../components/ui/Pagination';

interface Ticket {
  id: string;
  qrToken: string;
  status: string;
  ticketType: string;
  event: {
    title: string;
    startDate: string;
  };
}

export default function MyTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const { showToast } = useToast();


  async function fetchTickets() {
    setIsLoading(true);
    try {
      const res = await apiClient.get(`/api/v1/tickets/my-tickets?page=${page}&limit=10`);
      setTickets(res.data.data.data || res.data.data || []);
      if (res.data.data?.meta?.totalPages) {
        setTotalPages(res.data.data.meta.totalPages);
      }
    } catch {
      showToast('Gagal memuat daftar tiket', 'error');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleDateString('id-ID', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <ProtectedRoute allowedRoles={['CUSTOMER', 'ORGANIZER']}>
      <MainLayout>
        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem 1rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '2rem', color: 'var(--text-main)' }}>
            Tiket Saya
          </h1>

          {isLoading ? (
            <Spinner fullPage />
          ) : tickets.length === 0 ? (
            <EmptyState 
              title="Belum ada tiket" 
              description="Anda belum memiliki tiket. Silakan beli tiket terlebih dahulu."
              icon={<TicketIcon size={48} />}
            />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
              {tickets.map((ticket) => (
                <Card key={ticket.id} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ marginBottom: '1rem' }}>
                    <Badge variant={ticket.status === 'ISSUED' ? 'success' : 'secondary'} style={{ marginBottom: '0.75rem' }}>
                      {ticket.status === 'ISSUED' ? 'Aktif' : 'Terpakai'}
                    </Badge>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.5rem', lineHeight: '1.3' }}>
                      {ticket.event.title}
                    </h3>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flexGrow: 1, marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', color: 'var(--text-muted)' }}>
                      <Calendar size={16} style={{ marginTop: '2px' }} />
                      <span style={{ fontSize: '0.875rem' }}>{formatDate(ticket.event.startDate)}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', color: 'var(--text-muted)' }}>
                      <TicketIcon size={16} style={{ marginTop: '2px' }} />
                      <span style={{ fontSize: '0.875rem' }}>{ticket.ticketType}</span>
                    </div>
                  </div>
                  
                  <Button 
                    fullWidth 
                    variant={ticket.status === 'ISSUED' ? 'primary' : 'outline'}
                    onClick={() => setSelectedTicket(ticket)}
                  >
                    Lihat QR Code
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>

        {!isLoading && tickets.length > 0 && (
          <Pagination 
            currentPage={page} 
            totalPages={totalPages} 
            onPageChange={setPage} 
          />
        )}

        {/* QR Code Modal */}
        <Modal 
          isOpen={!!selectedTicket} 
          onClose={() => setSelectedTicket(null)} 
          title="E-Ticket"
        >
          {selectedTicket && (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div style={{ marginBottom: '1.5rem', fontWeight: 600, fontSize: '1.125rem' }}>
                {selectedTicket.event.title}
              </div>
              
              <div style={{ display: 'inline-block', padding: '1rem', background: 'white', borderRadius: '0.5rem', marginBottom: '1.5rem' }}>
                <QRCodeSVG 
                  value={selectedTicket.qrToken} 
                  size={200}
                  level="H"
                />
              </div>
              
              <div style={{ backgroundColor: 'var(--bg-surface-hover)', padding: '1rem', borderRadius: '0.5rem' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Tipe Tiket</p>
                <p style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '1rem' }}>{selectedTicket.ticketType}</p>
                
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Status</p>
                <Badge variant={selectedTicket.status === 'ISSUED' ? 'success' : 'secondary'}>
                  {selectedTicket.status === 'ISSUED' ? 'VALID' : 'USED'}
                </Badge>
              </div>
              
              <p style={{ marginTop: '1.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Tunjukkan QR Code ini kepada petugas di lokasi acara.
              </p>
            </div>
          )}
        </Modal>
      </MainLayout>
    </ProtectedRoute>
  );
}
