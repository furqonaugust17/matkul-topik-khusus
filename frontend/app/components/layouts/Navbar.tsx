"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { Menu, X, Ticket } from 'lucide-react';
import styles from './Navbar.module.css';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  return (
    <nav className={styles.navbar}>
      <div className={styles.navContainer}>
        <div className={styles.logoContainer}>
          <Link href="/" className={styles.logo}>
            <Ticket className={styles.logoIcon} />
            <span>EventHub</span>
          </Link>
        </div>

        {/* Desktop Menu */}
        <div className={styles.desktopMenu}>
          <Link href="/" className={styles.navLink}>Home</Link>
          <Link href="/events" className={styles.navLink}>Events</Link>
          <Link href="/categories" className={styles.navLink}>Categories</Link>
          <Link href="/venues" className={styles.navLink}>Venues</Link>
          
          {isAuthenticated ? (
            <div className={styles.userMenu}>
              <span className={styles.userName}>Hi, {user?.name}</span>
              {user?.role === 'ORGANIZER' && (
                <Link href="/organizer/events" className={styles.navLink}>My Events</Link>
              )}
              {user?.role === 'CUSTOMER' && (
                <>
                  <Link href="/orders" className={styles.navLink}>Pesanan Saya</Link>
                  <Link href="/my-tickets" className={styles.navLink}>My Tickets</Link>
                </>
              )}
              {(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && (
                <Link href="/admin/dashboard" className={styles.navLink}>Dashboard</Link>
              )}
              <Button variant="outline" size="sm" onClick={logout}>Logout</Button>
            </div>
          ) : (
            <div className={styles.authButtons}>
              <Link href="/login"><Button variant="outline" size="sm">Login</Button></Link>
              <Link href="/register"><Button variant="primary" size="sm">Register</Button></Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <div className={styles.mobileMenuToggle}>
          <button onClick={toggleMobileMenu} className={styles.iconButton}>
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className={styles.mobileMenu}>
          <div className={styles.mobileNavLinks}>
            <Link href="/" className={styles.mobileNavLink} onClick={toggleMobileMenu}>Home</Link>
            <Link href="/events" className={styles.mobileNavLink} onClick={toggleMobileMenu}>Events</Link>
            <Link href="/categories" className={styles.mobileNavLink} onClick={toggleMobileMenu}>Categories</Link>
            <Link href="/venues" className={styles.mobileNavLink} onClick={toggleMobileMenu}>Venues</Link>
            
            {isAuthenticated ? (
              <>
                <div className={styles.mobileDivider} />
                <span className={styles.mobileUserName}>Hi, {user?.name}</span>
                {user?.role === 'ORGANIZER' && (
                  <Link href="/organizer/events" className={styles.mobileNavLink} onClick={toggleMobileMenu}>My Events</Link>
                )}
                {user?.role === 'CUSTOMER' && (
                  <>
                    <Link href="/orders" className={styles.mobileNavLink} onClick={toggleMobileMenu}>Pesanan Saya</Link>
                    <Link href="/my-tickets" className={styles.mobileNavLink} onClick={toggleMobileMenu}>My Tickets</Link>
                  </>
                )}
                {(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && (
                  <Link href="/admin/dashboard" className={styles.mobileNavLink} onClick={toggleMobileMenu}>Dashboard</Link>
                )}
                <Button variant="outline" fullWidth onClick={() => { logout(); toggleMobileMenu(); }}>Logout</Button>
              </>
            ) : (
              <>
                <div className={styles.mobileDivider} />
                <Link href="/login" onClick={toggleMobileMenu}>
                  <Button variant="outline" fullWidth className={styles.mobileBtn}>Login</Button>
                </Link>
                <Link href="/register" onClick={toggleMobileMenu}>
                  <Button variant="primary" fullWidth className={styles.mobileBtn}>Register</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
