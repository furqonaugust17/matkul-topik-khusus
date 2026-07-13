import React from 'react';
import Link from 'next/link';

export default function EventsPage() {
  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h1>Semua Event</h1>
      <p>Halaman ini sedang dalam pengembangan.</p>
      <Link href="/" style={{ color: 'blue', textDecoration: 'underline' }}>
        Kembali ke Beranda
      </Link>
    </div>
  );
}
