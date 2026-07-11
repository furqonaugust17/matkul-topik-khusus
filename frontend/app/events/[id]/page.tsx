"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { MainLayout } from '../../components/layouts/MainLayout';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { Card } from '../../components/ui/Card';
import { useToast } from '../../components/ui/ToastProvider';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../lib/apiClient';
import { Calendar, MapPin, Clock } from 'lucide-react';
import styles from './EventDetail.module.css';

interface TicketType {
  id: number;
  name: string;
  price: number;
  capacity: number;
  _count?: { tickets: number };
}

interface EventDetail {
  id: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  venueName: string;
  category: { name: string };
  organizer: { name: string };
  ticketTypes: TicketType[];
}

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params;
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState<EventDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // State for selected tickets: { [ticketTypeId]: quantity }
  const [selectedTickets, setSelectedTickets] = useState<Record<number, number>>({});


  async function fetchEventDetail() {
    setIsLoading(true);
    try {
      const res = await apiClient.get(`/api/v1/events/${id}`);
      setEvent(res.data.data);
    } catch {
      showToast('Gagal memuat detail event', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (id) fetchEventDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleQtyChange = (ticketId: number, qty: number, maxAvailable: number) => {
    if (qty < 0) return;
    if (qty > maxAvailable) {
      showToast('Kuantitas melebihi stok yang tersedia', 'warning');
      return;
    }
    
    setSelectedTickets(prev => {
      const updated = { ...prev };
      if (qty === 0) {
        delete updated[ticketId];
      } else {
        updated[ticketId] = qty;
      }
      return updated;
    });
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      showToast('Silakan login terlebih dahulu untuk membeli tiket', 'info');
      router.push(`/login?redirect=/events/${id}`);
      return;
    }

    const ticketsToBuy = Object.keys(selectedTickets).map(ticketId => {
      const tid = Number(ticketId);
      const qty = selectedTickets[tid];
      const type = event?.ticketTypes.find(t => t.id === tid);
      return {
        ticketTypeId: tid,
        name: type?.name,
        price: type?.price,
        quantity: qty
      };
    });

    if (ticketsToBuy.length === 0) {
      showToast('Pilih minimal 1 tiket untuk melanjutkan', 'warning');
      return;
    }

    // Save to sessionStorage
    const checkoutData = {
      eventId: event?.id,
      eventTitle: event?.title,
      tickets: ticketsToBuy
    };
    sessionStorage.setItem('checkoutData', JSON.stringify(checkoutData));
    
    // Navigate to checkout
    router.push('/checkout');
  };

  if (isLoading) return <MainLayout><Spinner fullPage /></MainLayout>;
  if (!event) return <MainLayout><div style={{ textAlign: 'center', padding: '4rem' }}>Event tidak ditemukan</div></MainLayout>;

  const formatDateTime = (isoDate: string) => {
    return new Date(isoDate).toLocaleString('id-ID', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const formatPrice = (price: number) => {
    return price === 0 
      ? 'Gratis' 
      : new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(price);
  };

  const isEventEnded = new Date(event.endDate) < new Date();
  
  // Calculate Total
  const totalAmount = Object.keys(selectedTickets).reduce((sum, ticketId) => {
    const qty = selectedTickets[Number(ticketId)];
    const price = event.ticketTypes.find(t => t.id === Number(ticketId))?.price || 0;
    return sum + (qty * price);
  }, 0);

  return (
    <MainLayout>
      <div className={styles.container}>
        {/* Banner Section */}
        <div className={styles.banner}>
           <div className={styles.bannerPlaceholder}>
             <h1>{event.title}</h1>
           </div>
        </div>

        <div className={styles.contentGrid}>
          {/* Main Info */}
          <div className={styles.mainInfo}>
            <div className={styles.header}>
              <Badge variant="primary" className={styles.categoryBadge}>{event.category?.name}</Badge>
              <h1 className={styles.title}>{event.title}</h1>
              <p className={styles.organizer}>Diselenggarakan oleh <strong>{event.organizer?.name}</strong></p>
            </div>

            <div className={styles.detailsBox}>
              <div className={styles.detailRow}>
                <Calendar className={styles.icon} />
                <div>
                  <p className={styles.detailLabel}>Mulai</p>
                  <p className={styles.detailValue}>{formatDateTime(event.startDate)}</p>
                </div>
              </div>
              <div className={styles.detailRow}>
                <Clock className={styles.icon} />
                <div>
                  <p className={styles.detailLabel}>Selesai</p>
                  <p className={styles.detailValue}>{formatDateTime(event.endDate)}</p>
                </div>
              </div>
              <div className={styles.detailRow}>
                <MapPin className={styles.icon} />
                <div>
                  <p className={styles.detailLabel}>Lokasi</p>
                  <p className={styles.detailValue}>{event.venueName}</p>
                </div>
              </div>
            </div>

            <div className={styles.descriptionSection}>
              <h2>Deskripsi Event</h2>
              <div className={styles.descriptionContent} dangerouslySetInnerHTML={{ __html: event.description.replace(/\n/g, '<br/>') }} />
            </div>
          </div>

          {/* Ticket Section */}
          <div className={styles.ticketSection}>
            <Card className={styles.ticketCard}>
              <h2 className={styles.ticketSectionTitle}>Pilih Tiket</h2>
              
              {isEventEnded ? (
                <div className={styles.endedMessage}>
                  Event ini sudah berakhir.
                </div>
              ) : (
                <div className={styles.ticketList}>
                  {event.ticketTypes.map(ticket => {
                    // In a real scenario, sold count is from ticket._count.tickets or similar
                    // Let's assume ticket._count.tickets is the number of sold tickets
                    const sold = ticket._count?.tickets || 0;
                    const available = ticket.capacity - sold;
                    const isSoldOut = available <= 0;
                    const selectedQty = selectedTickets[ticket.id] || 0;

                    return (
                      <div key={ticket.id} className={`${styles.ticketTypeItem} ${isSoldOut ? styles.soldOut : ''}`}>
                        <div className={styles.ticketInfo}>
                          <h3 className={styles.ticketName}>{ticket.name}</h3>
                          <p className={styles.ticketPrice}>{formatPrice(ticket.price)}</p>
                          <p className={styles.ticketStock}>Sisa: {available}</p>
                        </div>
                        <div className={styles.ticketControls}>
                          {isSoldOut ? (
                            <Badge variant="danger">Habis</Badge>
                          ) : (
                            <div className={styles.qtyPicker}>
                              <button 
                                className={styles.qtyBtn} 
                                onClick={() => handleQtyChange(ticket.id, selectedQty - 1, available)}
                                disabled={selectedQty === 0}
                              >-</button>
                              <span className={styles.qtyDisplay}>{selectedQty}</span>
                              <button 
                                className={styles.qtyBtn} 
                                onClick={() => handleQtyChange(ticket.id, selectedQty + 1, available)}
                                disabled={selectedQty >= available || selectedQty >= 5} // limit max 5 per checkout
                              >+</button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {!isEventEnded && (
                <div className={styles.checkoutFooter}>
                  <div className={styles.totalRow}>
                    <span>Total</span>
                    <span className={styles.totalAmount}>{formatPrice(totalAmount)}</span>
                  </div>
                  <Button 
                    fullWidth 
                    size="lg" 
                    onClick={handleCheckout} 
                    disabled={Object.keys(selectedTickets).length === 0}
                  >
                    Beli Tiket
                  </Button>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
