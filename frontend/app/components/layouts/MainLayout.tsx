import React from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <>
      <Navbar />
      <main style={{ flexGrow: 1, minHeight: 'calc(100vh - 4rem - 200px)' }}>
        {children}
      </main>
      <Footer />
    </>
  );
};
