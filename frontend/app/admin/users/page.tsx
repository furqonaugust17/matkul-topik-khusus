"use client";

import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../components/layouts/DashboardLayout';
import { ProtectedRoute } from '../../components/auth/ProtectedRoute';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { useToast } from '../../components/ui/ToastProvider';
import { Button } from '../../components/ui/Button';
import { Trash } from 'lucide-react';
import { apiClient } from '../../lib/apiClient';
import { useAuth } from '../../context/AuthContext';
import { Pagination } from '../../components/ui/Pagination';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  isEmailVerified: boolean;
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const { showToast } = useToast();
  const { user: currentUser } = useAuth();

  // Simple debounce for search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset page on new search
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    async function fetchUsers() {
      setIsLoading(true);
      try {
        const queryParams = new URLSearchParams({
          page: page.toString(),
          limit: '10',
          ...(debouncedSearch && { search: debouncedSearch })
        });
        const res = await apiClient.get(`/api/v1/users?${queryParams.toString()}`);
        setUsers(res.data.data.data || res.data.data || []);
        if (res.data.data?.meta?.totalPages) {
          setTotalPages(res.data.data.meta.totalPages);
        } else {
          setTotalPages(1);
        }
      } catch {
        showToast('Gagal memuat daftar pengguna', 'error');
      } finally {
        setIsLoading(false);
      }
    }
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, debouncedSearch]);

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric',
    });
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    if (!window.confirm(`Ubah role pengguna menjadi ${newRole}?`)) return;
    try {
      await apiClient.patch(`/api/v1/users/${userId}/role`, { role: newRole });
      showToast('Role berhasil diubah', 'success');
      
      // Refresh list
      const res = await apiClient.get(`/api/v1/users?page=${page}&limit=10`);
      setUsers(res.data.data.data || res.data.data || []);
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Gagal mengubah role', 'error');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Anda yakin ingin menghapus pengguna ini?')) return;
    try {
      await apiClient.delete(`/api/v1/users/${userId}`);
      showToast('Pengguna berhasil dihapus', 'success');
      
      // Refresh list
      const res = await apiClient.get(`/api/v1/users?page=${page}&limit=10`);
      setUsers(res.data.data.data || res.data.data || []);
    } catch (error: any) {
      showToast(error.response?.data?.message || 'Gagal menghapus pengguna', 'error');
    }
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
      <DashboardLayout>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Manage Users</h1>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <input 
                type="text" 
                placeholder="Cari user (nama/email)..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ 
                  padding: '0.5rem 1rem', 
                  borderRadius: 'var(--radius-md)', 
                  border: '1px solid var(--border-color)', 
                  backgroundColor: 'var(--surface-color)', 
                  color: 'var(--text-main)',
                  minWidth: '250px'
                }}
              />
            </div>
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
                    {currentUser?.role === 'SUPER_ADMIN' && (
                      <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-main)' }}>{user.name}</td>
                      <td style={{ padding: '1rem', color: 'var(--text-main)' }}>{user.email}</td>
                      <td style={{ padding: '1rem' }}>{getRoleBadge(user.role)}</td>
                      <td style={{ padding: '1rem' }}>
                        {user.isEmailVerified ? (
                          <Badge variant="success">Verified</Badge>
                        ) : (
                          <Badge variant="warning">Unverified</Badge>
                        )}
                      </td>
                      <td style={{ padding: '1rem', color: 'var(--text-main)' }}>{formatDate(user.createdAt)}</td>
                      {currentUser?.role === 'SUPER_ADMIN' && (
                        <td style={{ padding: '1rem' }}>
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <select 
                              value={user.role} 
                              onChange={(e) => handleRoleChange(user.id, e.target.value)}
                              disabled={user.id === currentUser?.id}
                              style={{ 
                                padding: '0.4rem', 
                                borderRadius: '4px', 
                                border: '1px solid var(--border-color)',
                                backgroundColor: 'var(--surface-color)',
                                color: 'var(--text-main)'
                              }}
                            >
                              <option value="CUSTOMER">Customer</option>
                              <option value="ORGANIZER">Organizer</option>
                              <option value="ADMIN">Admin</option>
                              <option value="SUPER_ADMIN">Super Admin</option>
                            </select>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleDeleteUser(user.id)} 
                              disabled={user.id === currentUser?.id}
                              style={{ padding: '0.4rem', color: 'var(--danger)' }} 
                              title="Delete User"
                            >
                              <Trash size={16} />
                            </Button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={currentUser?.role === 'SUPER_ADMIN' ? 6 : 5} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        Belum ada data pengguna.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </Card>
          )}

          {!isLoading && users.length > 0 && (
            <Pagination 
              currentPage={page} 
              totalPages={totalPages} 
              onPageChange={setPage} 
            />
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
