"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '../components/layouts/MainLayout';
import { Card } from '../components/ui/Card';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';
import { apiClient } from '../lib/apiClient';
import { MapPin, Users } from 'lucide-react';

interface Venue {
  id: string;
  name: string;
  address: string;
  capacity: number;
}

export default function VenuesPage() {
  const router = useRouter();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    async function fetchVenues() {
      setIsLoading(true);
      try {
        const res = await apiClient.get(`/api/v1/venues?page=${page}&limit=12`);
        setVenues(res.data?.data?.data || res.data?.data || []);
        if (res.data?.data?.meta?.totalPages) {
          setTotalPages(res.data.data.meta.totalPages);
        }
      } catch (error) {
        console.error('Failed to fetch venues', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchVenues();
  }, [page]);

  return (
    <MainLayout>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '2rem' }}>
          Jelajahi Venue Event
        </h1>
        
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
            <Spinner size="lg" />
          </div>
        ) : venues.length === 0 ? (
          <EmptyState 
            title="Venue Kosong" 
            description="Saat ini belum ada venue event yang ditambahkan."
          />
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
            gap: '1.5rem' 
          }}>
            {venues.map((venue) => (
              <Card 
                key={venue.id} 
                style={{ 
                  padding: '1.5rem', 
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  transition: 'transform 0.2s, box-shadow 0.2s'
                }}
                onClick={() => router.push(`/events?venueId=${venue.id}`)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ 
                    padding: '0.75rem', 
                    backgroundColor: 'var(--bg-surface-hover)', 
                    borderRadius: 'var(--radius-full)',
                    color: 'var(--primary)'
                  }}>
                    <MapPin size={24} />
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    {venue.name}
                  </h3>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <MapPin size={16} style={{ marginTop: '2px', flexShrink: 0 }} />
                    <span style={{ lineHeight: '1.4' }}>{venue.address}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Users size={16} style={{ flexShrink: 0 }} />
                    <span>Kapasitas: {new Intl.NumberFormat('id-ID').format(venue.capacity)} orang</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {!isLoading && venues.length > 0 && (
          <Pagination 
            currentPage={page} 
            totalPages={totalPages} 
            onPageChange={setPage} 
          />
        )}
      </div>
    </MainLayout>
  );
}
