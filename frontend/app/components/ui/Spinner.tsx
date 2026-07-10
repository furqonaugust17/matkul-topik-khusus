import React from 'react';
import styles from './Spinner.module.css';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  fullPage?: boolean;
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', fullPage = false }) => {
  const spinner = (
    <svg className={`${styles.spinner} ${styles[`spinner-${size}`]}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className={styles.track} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className={styles.head} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );

  if (fullPage) {
    return <div className={styles.fullPageContainer}>{spinner}</div>;
  }

  return spinner;
};
