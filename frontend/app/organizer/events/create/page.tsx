"use client";

import React from 'react';
import { MainLayout } from '../../../components/layouts/MainLayout';
import { ProtectedRoute } from '../../../components/auth/ProtectedRoute';
import { EventForm } from '../components/EventForm';

export default function CreateEventPage() {
  return (
    <ProtectedRoute allowedRoles={['ORGANIZER']}>
      <MainLayout>
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 1rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '2rem' }}>
            Buat Event Baru
          </h1>
          <EventForm />
        </div>
      </MainLayout>
    </ProtectedRoute>
  );
}
