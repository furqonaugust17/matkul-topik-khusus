"use client";

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { MainLayout } from '../../../../components/layouts/MainLayout';
import { ProtectedRoute } from '../../../../components/auth/ProtectedRoute';
import { EventForm } from '../../components/EventForm';
import { TicketTypeManager } from '../../components/TicketTypeManager';
import { Spinner } from '../../../../components/ui/Spinner';
import { useToast } from '../../../../components/ui/ToastProvider';
import { apiClient } from '../../../../lib/apiClient';

interface EventData {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  venueId: string;
  startDate: string;
  endDate: string;
  imageUrl: string;
  status: string;
}

export default function EditEventPage() {
  const { id } = useParams();
  const [eventData, setEventData] = useState<EventData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchEvent() {
      try {
        const res = await apiClient.get(`/api/v1/events/${id}`);
        setEventData(res.data.data);
      } catch {
        showToast('Gagal memuat detail event', 'error');
      } finally {
        setIsLoading(false);
      }
    }
    
    if (id) {
      fetchEvent();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <ProtectedRoute allowedRoles={['ORGANIZER']}>
      <MainLayout>
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 1rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '2rem' }}>
            Edit Event
          </h1>
          
          {isLoading ? (
            <Spinner />
          ) : eventData ? (
            <>
              <EventForm initialData={eventData} isEdit />
              
              <div style={{ marginTop: '3rem' }}>
                {/* Placeholder for Ticket Type Manager */}
                <h2 style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '1rem' }}>
                  Manage Ticket Types
                </h2>
                <TicketTypeManager eventId={eventData.id} isDraft={eventData.status === 'DRAFT'} />
              </div>
            </>
          ) : (
            <p>Event tidak ditemukan.</p>
          )}
        </div>
      </MainLayout>
    </ProtectedRoute>
  );
}
