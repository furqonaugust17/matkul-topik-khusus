import { MainLayout } from './components/layouts/MainLayout';

export default function Home() {
  return (
    <MainLayout>
      <div style={{ padding: '4rem 1rem', textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '1rem' }}>
          Discover the Best Events Near You
        </h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
          EventHub is your ultimate ticketing platform for concerts, workshops, and more.
        </p>
      </div>
    </MainLayout>
  );
}
