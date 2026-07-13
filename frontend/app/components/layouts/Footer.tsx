import React from 'react';
import Link from 'next/link';
import styles from './Footer.module.css';

export const Footer: React.FC = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.topSection}>
          <div className={styles.brand}>
            <h3 className={styles.brandName}>EventHub</h3>
            <p className={styles.brandDesc}>
              Premium event ticketing platform for discovering and managing world-class experiences.
            </p>
          </div>
          <div className={styles.links}>
            <div className={styles.linkGroup}>
              <h4 className={styles.groupTitle}>Explore</h4>
              <Link href="/events" prefetch={false} className={styles.link}>All Events</Link>
              <Link href="/categories" prefetch={false} className={styles.link}>Categories</Link>
              <Link href="/venues" prefetch={false} className={styles.link}>Venues</Link>
            </div>
            <div className={styles.linkGroup}>
              <h4 className={styles.groupTitle}>Company</h4>
              <Link href="/about" prefetch={false} className={styles.link}>About Us</Link>
              <Link href="/contact" prefetch={false} className={styles.link}>Contact</Link>
              <Link href="/terms" prefetch={false} className={styles.link}>Terms of Service</Link>
            </div>
          </div>
        </div>
        <div className={styles.bottomSection}>
          <p>&copy; {new Date().getFullYear()} EventHub. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
