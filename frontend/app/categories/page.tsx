"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '../components/layouts/MainLayout';
import { Card } from '../components/ui/Card';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';
import { apiClient } from '../lib/apiClient';
import { Tag } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  description: string;
}

export default function CategoriesPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    async function fetchCategories() {
      setIsLoading(true);
      try {
        const res = await apiClient.get(`/api/v1/categories?page=${page}&limit=12`);
        setCategories(res.data?.data?.data || res.data?.data || []);
        if (res.data?.data?.meta?.totalPages) {
          setTotalPages(res.data.data.meta.totalPages);
        }
      } catch (error) {
        console.error('Failed to fetch categories', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchCategories();
  }, [page]);

  return (
    <MainLayout>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '2rem' }}>
          Jelajahi Kategori Event
        </h1>
        
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
            <Spinner size="lg" />
          </div>
        ) : categories.length === 0 ? (
          <EmptyState 
            title="Kategori Kosong" 
            description="Saat ini belum ada kategori event yang ditambahkan."
          />
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
            gap: '1.5rem' 
          }}>
            {categories.map((cat) => (
              <Card 
                key={cat.id} 
                style={{ 
                  padding: '1.5rem', 
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  transition: 'transform 0.2s, box-shadow 0.2s'
                }}
                onClick={() => router.push(`/events?categoryId=${cat.id}`)}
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
                    <Tag size={24} />
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    {cat.name}
                  </h3>
                </div>
                {cat.description && (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5' }}>
                    {cat.description}
                  </p>
                )}
              </Card>
            ))}
          </div>
        )}

        {!isLoading && categories.length > 0 && (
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
