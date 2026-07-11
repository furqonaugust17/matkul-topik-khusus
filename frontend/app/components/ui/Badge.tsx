import React from 'react';
import styles from './Badge.module.css';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
  style?: React.CSSProperties;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'primary', className = '', style }) => {
  return (
    <span className={`${styles.badge} ${styles[`badge-${variant}`]} ${className}`} style={style}>
      {children}
    </span>
  );
};
