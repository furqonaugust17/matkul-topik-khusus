"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { useToast } from '../../../components/ui/ToastProvider';
import { apiClient } from '../../../lib/apiClient';
import styles from './EventForm.module.css';

interface Category {
  id: string;
  name: string;
}

interface Venue {
  id: string;
  name: string;
}

interface EventFormData {
  title: string;
  description: string;
  categoryId: string;
  venueId: string;
  startDate: string;
  endDate: string;
  imageUrl: string;
}

interface EventFormProps {
  initialData?: EventFormData & { id: string };
  isEdit?: boolean;
}

export const EventForm: React.FC<EventFormProps> = ({ initialData, isEdit }) => {
  const router = useRouter();
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState<EventFormData>({
    title: initialData?.title || '',
    description: initialData?.description || '',
    categoryId: initialData?.categoryId || '',
    venueId: initialData?.venueId || '',
    startDate: initialData?.startDate ? new Date(initialData.startDate).toISOString().slice(0, 16) : '',
    endDate: initialData?.endDate ? new Date(initialData.endDate).toISOString().slice(0, 16) : '',
    imageUrl: initialData?.imageUrl || '',
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const [catRes, venRes] = await Promise.all([
          apiClient.get('/api/v1/categories'),
          apiClient.get('/api/v1/venues'),
        ]);
        setCategories(catRes.data.data.items || []);
        setVenues(venRes.data.data.items || []);
      } catch {
        showToast('Gagal memuat kategori atau venue', 'error');
      }
    }
    fetchData();
  }, [showToast]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const payload = {
        ...formData,
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
      };

      if (isEdit && initialData?.id) {
        await apiClient.patch(`/api/v1/events/${initialData.id}`, payload);
        showToast('Event berhasil diupdate', 'success');
      } else {
        await apiClient.post('/api/v1/events', payload);
        showToast('Event berhasil dibuat', 'success');
        router.push('/organizer/events');
      }
    } catch (error: unknown) {
      showToast((error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Gagal menyimpan event', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card style={{ padding: '2rem' }}>
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label className={styles.label}>Judul Event</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className={styles.input}
            required
            placeholder="Masukkan judul event"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Kategori</label>
          <select
            name="categoryId"
            value={formData.categoryId}
            onChange={handleChange}
            className={styles.input}
            required
          >
            <option value="">Pilih Kategori</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Venue</label>
          <select
            name="venueId"
            value={formData.venueId}
            onChange={handleChange}
            className={styles.input}
            required
          >
            <option value="">Pilih Venue</option>
            {venues.map(v => (
              <option key={v.id} value={v.id}>{v.name}</option>
            ))}
          </select>
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Tanggal Mulai</label>
            <input
              type="datetime-local"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              className={styles.input}
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Tanggal Selesai</label>
            <input
              type="datetime-local"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              className={styles.input}
              required
            />
          </div>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>URL Gambar</label>
          <input
            type="url"
            name="imageUrl"
            value={formData.imageUrl}
            onChange={handleChange}
            className={styles.input}
            placeholder="https://example.com/image.jpg"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Deskripsi</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className={styles.input}
            rows={5}
            required
            placeholder="Jelaskan detail event Anda..."
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={isSubmitting}>
            Batal
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Menyimpan...' : (isEdit ? 'Simpan Perubahan' : 'Buat Event')}
          </Button>
        </div>
      </form>
    </Card>
  );
}
