"use client";

import React, { useEffect, useState } from 'react';
import { MainLayout } from './components/layouts/MainLayout';
import { EventCard } from './components/ui/EventCard';
import { Input } from './components/ui/Input';
import { Spinner } from './components/ui/Spinner';
import { EmptyState } from './components/ui/EmptyState';
import { Search } from 'lucide-react';
import { apiClient } from './lib/apiClient';
import { Pagination } from './components/ui/Pagination';

interface Event {
  id: string;
  title: string;
  categoryId: string;
  startDate: string;
  endDate: string;
  venue: {
    name: string;
  };
  category: {
    id: string;
    name: string;
  };
  ticketTypes: {
    price: number;
  }[];
}

interface Category {
  id: string;
  name: string;
}

export default function Home() {
  const [events, setEvents] = useState<Event[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Filters
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, selectedCategory]);


  async function fetchData() {
    setIsLoading(true);
    try {
      // Build query params
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (selectedCategory) params.append('categoryId', selectedCategory);
      // Status published default handled by backend or we pass it
      params.append('status', 'PUBLISHED');
      params.append('page', page.toString());
      params.append('limit', '12'); // Use 12 for grid

      const [eventsRes, catRes] = await Promise.all([
        apiClient.get(`/api/v1/events?${params.toString()}`),
        apiClient.get('/api/v1/categories')
      ]);

      // Set events array from CQRS paginated response
      const eventsData = eventsRes.data.data.data || eventsRes.data.data || [];
      setEvents(eventsData);
      
      if (eventsRes.data.data?.meta?.totalPages) {
        setTotalPages(eventsRes.data.data.meta.totalPages);
      }
      
      // catRes.data is the axios body -> { data: { data: [...categories], meta: ... } }
      if (categories.length === 0) {
        setCategories(catRes.data?.data?.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch events', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, selectedCategory]);

  return (
    <MainLayout>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
        
        {/* Header & Filters */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '1.5rem' }}>
            Temukan Event Menarik
          </h1>
          
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ flexGrow: 1, minWidth: '250px' }}>
              <Input 
                placeholder="Cari nama event..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                icon={<Search size={18} />}
              />
            </div>
            
            <div style={{ minWidth: '200px' }}>
              <select 
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.625rem 0.75rem',
                  fontSize: '0.875rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-main)',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="">Semua Kategori</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Event Grid */}
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
            <Spinner size="lg" />
          </div>
        ) : events.length === 0 ? (
          <EmptyState 
            title="Tidak Ada Event" 
            description="Maaf, kami tidak menemukan event yang sesuai dengan pencarian Anda."
          />
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
            gap: '1.5rem' 
          }}>
            {events.map((event) => {
              const lowestPrice = event.ticketTypes?.length > 0 
                ? Math.min(...event.ticketTypes.map(t => t.price)) 
                : 0;

              return (
                <EventCard
                  key={event.id}
                  id={event.id}
                  title={event.title}
                  category={event.category?.name || 'Uncategorized'}
                  startDate={event.startDate}
                  venueName={event.venue?.name || 'Venue tidak diketahui'}
                  lowestPrice={lowestPrice}
                />
              );
            })}
          </div>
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
  );
}
