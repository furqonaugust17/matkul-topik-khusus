"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { useToast } from '../../../components/ui/ToastProvider';
import { apiClient } from '../../../lib/apiClient';
import { Trash, Plus, Save, X } from 'lucide-react';
import styles from './EventForm.module.css';

interface TicketType {
  id: string;
  name: string;
  description: string;
  price: number;
  totalStock: number;
}

interface TicketTypeManagerProps {
  eventId: string;
  isDraft: boolean;
}

export const TicketTypeManager: React.FC<TicketTypeManagerProps> = ({ eventId, isDraft }) => {
  const [ticketTypes, setTicketTypes] = useState<TicketType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newTicket, setNewTicket] = useState({ name: '', description: '', price: 0, totalStock: 0 });
  const { showToast } = useToast();

  const fetchTicketTypes = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await apiClient.get(`/api/v1/events/${eventId}/ticket-types`);
      setTicketTypes(res.data.data.items || []);
    } catch {
      showToast('Gagal memuat jenis tiket', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [eventId, showToast]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTicketTypes();
  }, [fetchTicketTypes]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post(`/api/v1/events/${eventId}/ticket-types`, newTicket);
      showToast('Jenis tiket berhasil ditambahkan', 'success');
      setIsAdding(false);
      setNewTicket({ name: '', description: '', price: 0, totalStock: 0 });
      fetchTicketTypes();
    } catch (error: unknown) {
      showToast((error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Gagal menambah tiket', 'error');
    }
  };

  const handleDelete = async (ticketTypeId: string) => {
    if (!window.confirm('Yakin ingin menghapus jenis tiket ini?')) return;
    try {
      await apiClient.delete(`/api/v1/events/${eventId}/ticket-types/${ticketTypeId}`);
      showToast('Jenis tiket berhasil dihapus', 'success');
      fetchTicketTypes();
    } catch (error: unknown) {
      showToast((error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Gagal menghapus tiket', 'error');
    }
  };

  const formatPrice = (price: number) => {
    return price === 0 ? 'Gratis' : new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(price);
  };

  return (
    <div>
      {isLoading ? (
        <p>Memuat tiket...</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {ticketTypes.map(ticket => (
            <Card key={ticket.id} style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>{ticket.name}</h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{ticket.description}</p>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--primary)' }}>
                  <span>{formatPrice(ticket.price)}</span>
                  <span>Stok: {ticket.totalStock}</span>
                </div>
              </div>
              {isDraft && (
                <Button variant="outline" size="sm" onClick={() => handleDelete(ticket.id)} style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>
                  <Trash size={16} />
                </Button>
              )}
            </Card>
          ))}

          {ticketTypes.length === 0 && !isAdding && (
            <p style={{ color: 'var(--text-muted)' }}>Belum ada jenis tiket untuk event ini.</p>
          )}

          {isDraft && !isAdding && (
            <Button variant="outline" onClick={() => setIsAdding(true)} style={{ alignSelf: 'flex-start' }}>
              <Plus size={18} style={{ marginRight: '0.5rem' }} /> Tambah Jenis Tiket
            </Button>
          )}

          {isAdding && (
            <Card style={{ padding: '1.5rem', backgroundColor: 'var(--surface-color-alt)' }}>
              <form onSubmit={handleAdd} className={styles.form}>
                <h4 style={{ fontWeight: 600, color: 'var(--text-main)' }}>Tambah Tiket Baru</h4>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Nama Tiket</label>
                  <input type="text" value={newTicket.name} onChange={e => setNewTicket({...newTicket, name: e.target.value})} className={styles.input} required />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Deskripsi Singkat</label>
                  <input type="text" value={newTicket.description} onChange={e => setNewTicket({...newTicket, description: e.target.value})} className={styles.input} />
                </div>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Harga (Rp)</label>
                    <input type="number" min="0" value={newTicket.price} onChange={e => setNewTicket({...newTicket, price: parseInt(e.target.value) || 0})} className={styles.input} required />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Total Stok</label>
                    <input type="number" min="1" value={newTicket.totalStock} onChange={e => setNewTicket({...newTicket, totalStock: parseInt(e.target.value) || 0})} className={styles.input} required />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <Button type="button" variant="outline" onClick={() => setIsAdding(false)}><X size={16} /> Batal</Button>
                  <Button type="submit"><Save size={16} style={{ marginRight: '0.5rem' }} /> Simpan</Button>
                </div>
              </form>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
