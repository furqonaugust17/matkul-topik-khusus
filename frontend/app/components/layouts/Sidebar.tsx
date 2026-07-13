"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Calendar, Users, Ticket, LogOut } from 'lucide-react';
import styles from './Sidebar.module.css';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'SUPER_ADMIN'] },
    { name: 'Users', path: '/admin/users', icon: Users, roles: ['ADMIN', 'SUPER_ADMIN'] },
    { name: 'All Events', path: '/admin/events', icon: Calendar, roles: ['ADMIN', 'SUPER_ADMIN'] },
    { name: 'All Orders', path: '/admin/orders', icon: Ticket, roles: ['ADMIN', 'SUPER_ADMIN'] },
    { name: 'My Events', path: '/organizer/events', icon: Calendar, roles: ['ORGANIZER'] },
    { name: 'My Orders', path: '/my-orders', icon: Ticket, roles: ['CUSTOMER'] },
    { name: 'My Tickets', path: '/my-tickets', icon: Ticket, roles: ['CUSTOMER'] },
  ];

  const allowedNavItems = navItems.filter(item => user?.role && item.roles.includes(user.role));

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <h2 className={styles.brand}>EventHub</h2>
      </div>
      
      <div className={styles.navContent}>
        <div className={styles.navGroup}>
          <p className={styles.navGroupTitle}>Menu</p>
          {allowedNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.path);
            
            return (
              <Link key={item.path} href={item.path} className={`${styles.navItem} ${isActive ? styles.active : ''}`}>
                <Icon size={20} className={styles.navIcon} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className={styles.footer}>
        <div className={styles.userInfo}>
          <div className={styles.avatar}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className={styles.userDetails}>
            <p className={styles.userName}>{user?.name}</p>
            <p className={styles.userRole}>{user?.role}</p>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%' }}>
          <Link href="/" style={{ textDecoration: 'none' }}>
            <button className={styles.logoutBtn} style={{ backgroundColor: 'transparent', color: 'var(--text-main)', border: '1px solid var(--border-color)' }}>
              <span>Back to Home</span>
            </button>
          </Link>
          <button className={styles.logoutBtn} onClick={logout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
