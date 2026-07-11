"use client";

import React, { useEffect, useState } from 'react';
import { MainLayout } from '../../components/layouts/MainLayout';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { useToast } from '../../components/ui/ToastProvider';
import { apiClient } from '../../lib/apiClient';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  isVerified: boolean;
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchUsers() {
      try {
        const res = await apiClient.get('/api/v1/users');
        setUsers(res.data.data.items || []);
      } catch {
        showToast('Gagal memuat daftar pengguna', 'error');
      } finally {
        setIsLoading(false);
      }
    }
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric',
    });
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN': return <Badge variant="danger">Super Admin</Badge>;
      case 'ADMIN': return <Badge variant="primary">Admin</Badge>;
      case 'ORGANIZER': return <Badge variant="info">Organizer</Badge>;
      case 'CUSTOMER': return <Badge variant="secondary">Customer</Badge>;
      default: return <Badge>{role}</Badge>;
    }
  };

  return (
    <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
      <MainLayout>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Manage Users
            </h1>
          </div>

          {isLoading ? (
            <Spinner fullPage />
          ) : (
            <Card style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color-alt)' }}>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Name</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Email</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Role</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Status</th>
                    <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Joined Date</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-main)' }}>{user.name}</td>
                      <td style={{ padding: '1rem', color: 'var(--text-main)' }}>{user.email}</td>
                      <td style={{ padding: '1rem' }}>{getRoleBadge(user.role)}</td>
                      <td style={{ padding: '1rem' }}>
                        {user.isVerified ? (
                          <Badge variant="success">Verified</Badge>
                        ) : (
                          <Badge variant="warning">Unverified</Badge>
                        )}
                      </td>
                      <td style={{ padding: '1rem', color: 'var(--text-main)' }}>{formatDate(user.createdAt)}</td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        Belum ada data pengguna.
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
