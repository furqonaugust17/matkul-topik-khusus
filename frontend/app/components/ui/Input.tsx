import React from 'react';
import styles from './Input.module.css';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  fullWidth?: boolean;
  icon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, fullWidth = true, className = '', icon, ...props }, ref) => {
    const containerClasses = [
      styles.container,
      fullWidth ? styles.fullWidth : '',
      className,
    ].filter(Boolean).join(' ');

    const inputClasses = [
      styles.input,
      error ? styles.inputError : '',
      icon ? styles.withIcon : '',
    ].filter(Boolean).join(' ');

    return (
      <div className={containerClasses}>
        {label && <label className={styles.label}>{label}</label>}
        <div className={styles.inputWrapper}>
          {icon && <div className={styles.iconWrapper}>{icon}</div>}
          <input className={inputClasses} ref={ref} {...props} />
        </div>
        {error && <span className={styles.errorText}>{error}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';
