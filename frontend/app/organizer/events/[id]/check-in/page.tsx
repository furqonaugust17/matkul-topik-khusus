"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { MainLayout } from '../../../../components/layouts/MainLayout';
import { ProtectedRoute } from '../../../../components/auth/ProtectedRoute';
import { Card } from '../../../../components/ui/Card';
import { Button } from '../../../../components/ui/Button';
import { useToast } from '../../../../components/ui/ToastProvider';
import { apiClient, getErrorMessage } from '../../../../lib/apiClient';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { CheckCircle, AlertTriangle, XCircle, Search, Camera } from 'lucide-react';
import { Modal } from '../../../../components/ui/Modal';

interface CheckInStats {
  totalTickets: number;
  checkedIn: number;
}

interface CheckInResult {
  status: 'VALID' | 'ALREADY_USED' | 'INVALID';
  message: string;
  ticket?: {
    id: string;
    ticketType: string;
    eventTitle: string;
    attendeeName: string;
    attendeeEmail: string;
  };
}

export default function CheckInScannerPage() {
  const { id } = useParams();
  const [qrToken, setQrToken] = useState('');
  const [stats, setStats] = useState<CheckInStats | null>(null);
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isScannerActive, setIsScannerActive] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { showToast } = useToast();
  
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const isCooldownRef = useRef(false);

  const fetchStats = async () => {
    try {
      const res = await apiClient.get(`/api/v1/events/${id}/check-in/stats`);
      setStats(res.data?.data?.data || res.data?.data || res.data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (id) fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const onScanSuccess = (decodedText: string) => {
    if (isProcessing || isCooldownRef.current || isModalOpen) return;
    
    // Set cooldown
    isCooldownRef.current = true;
    setTimeout(() => {
      isCooldownRef.current = false;
    }, 2000); // 2 seconds cooldown

    setQrToken(decodedText);
    handleCheckIn(decodedText);
  };

  const onScanFailure = () => {};

  useEffect(() => {
    if (isScannerActive) {
      scannerRef.current = new Html5QrcodeScanner(
        "reader",
        { fps: 10, qrbox: {width: 250, height: 250} },
        /* verbose= */ false
      );
      
      scannerRef.current.render(onScanSuccess, onScanFailure);
    } else {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
        scannerRef.current = null;
      }
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isScannerActive]);



  async function handleCheckIn(tokenStr: string = qrToken) {
    if (!tokenStr.trim()) return;
    setIsProcessing(true);
    setResult(null);

    try {
      const res = await apiClient.post('/api/v1/check-in', { qrToken: tokenStr });
      const resultData = res.data?.data?.data || res.data?.data || res.data;
      setResult(resultData);
      fetchStats();
      if (resultData.status === 'VALID') {
        showToast('Check-in Berhasil', 'success');
      }
    } catch (error: unknown) {
      // API might return 400 for invalid/used tickets with the status inside the response
      const axiosError = error as { response?: { data?: { data?: CheckInResult } } };
      const errResponse = axiosError.response?.data?.data;
      if (errResponse?.status) {
        setResult(errResponse);
      } else {
        setResult({ status: 'INVALID', message: getErrorMessage(error, 'Terjadi kesalahan saat memverifikasi tiket') });
      }
    } finally {
      setIsProcessing(false);
      setQrToken(''); // Clear input
      setIsModalOpen(true);
    }
  };

  const renderResult = () => {
    if (!result) return null;

    let icon, color, bgColor;
    if (result.status === 'VALID') {
      icon = <CheckCircle size={48} color="var(--success)" />;
      color = 'var(--success)';
      bgColor = 'rgba(0, 184, 148, 0.1)';
    } else if (result.status === 'ALREADY_USED') {
      icon = <AlertTriangle size={48} color="var(--warning)" />;
      color = 'var(--warning)';
      bgColor = 'rgba(253, 203, 110, 0.1)';
    } else {
      icon = <XCircle size={48} color="var(--danger)" />;
      color = 'var(--danger)';
      bgColor = 'rgba(214, 48, 49, 0.1)';
    }

    return (
      <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: bgColor, border: `1px solid ${color}`, borderRadius: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
          {icon}
        </div>
        <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: color, marginBottom: '0.5rem' }}>
          {result.status}
        </h3>
        <p style={{ color: 'var(--text-main)', marginBottom: '1rem' }}>{result.message}</p>
        
        {result.ticket && (
          <div style={{ textAlign: 'left', backgroundColor: 'var(--surface-color)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <p><strong>Nama:</strong> {result.ticket.attendeeName}</p>
            <p><strong>Email:</strong> {result.ticket.attendeeEmail}</p>
            <p><strong>Jenis Tiket:</strong> {result.ticket.ticketType}</p>
            <p><strong>Event:</strong> {result.ticket.eventTitle}</p>
            <p><strong>Ticket ID:</strong> {result.ticket.id}</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <ProtectedRoute allowedRoles={['ORGANIZER']}>
      <MainLayout>
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 1rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '2rem' }}>
            Check-in Scanner
          </h1>

          {stats && (
            <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem' }}>
              <Card style={{ flex: 1, padding: '1.5rem', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600 }}>TICKETS SOLD</p>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.5rem' }}>{stats.totalTickets}</p>
              </Card>
              <Card style={{ flex: 1, padding: '1.5rem', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600 }}>CHECKED IN</p>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary)', marginTop: '0.5rem' }}>{stats.checkedIn}</p>
              </Card>
            </div>
          )}

          <Card style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              <div style={{ display: 'flex', gap: '1rem' }}>
                <input 
                  type="text" 
                  value={qrToken}
                  onChange={(e) => setQrToken(e.target.value)}
                  placeholder="Atau input QR Token manual..."
                  style={{ flex: 1, padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color-alt)', color: 'var(--text-main)' }}
                  onKeyDown={(e) => e.key === 'Enter' && handleCheckIn()}
                />
                <Button onClick={() => handleCheckIn()} disabled={isProcessing || !qrToken}>
                  <Search size={18} style={{ marginRight: '0.5rem' }} />
                  Verifikasi
                </Button>
              </div>

              <div style={{ textAlign: 'center', margin: '1rem 0' }}>
                <p style={{ color: 'var(--text-muted)' }}>— ATAU —</p>
              </div>

              <Button 
                onClick={() => setIsScannerActive(!isScannerActive)} 
                variant={isScannerActive ? 'outline' : 'primary'}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <Camera size={18} style={{ marginRight: '0.5rem' }} />
                {isScannerActive ? 'Tutup Kamera' : 'Buka Scanner Kamera'}
              </Button>

              {isScannerActive && (
                <div style={{ marginTop: '1rem', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                  <div id="reader" style={{ width: '100%' }}></div>
                </div>
              )}
            </div>
          </Card>

          <Modal 
            isOpen={isModalOpen} 
            onClose={() => setIsModalOpen(false)} 
            title="Hasil Verifikasi"
          >
            {renderResult()}
          </Modal>

        </div>
      </MainLayout>
    </ProtectedRoute>
  );
}
