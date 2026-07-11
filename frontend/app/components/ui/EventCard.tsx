import React from 'react';
import Link from 'next/link';
import { Calendar, MapPin } from 'lucide-react';
import { Badge } from './Badge';
import { Card } from './Card';
import styles from './EventCard.module.css';

interface EventCardProps {
  id: number;
  title: string;
  category: string;
  startDate: string;
  venueName: string;
  lowestPrice: number;
  imageUrl?: string;
}

export const EventCard: React.FC<EventCardProps> = ({
  id,
  title,
  category,
  startDate,
  venueName,
  lowestPrice,
  imageUrl,
}) => {
  const formattedDate = new Date(startDate).toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const formattedPrice = lowestPrice === 0 
    ? 'Gratis' 
    : new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(lowestPrice);

  return (
    <Link href={`/events/${id}`} className={styles.link}>
      <Card className={styles.cardContainer}>
        <div className={styles.imageWrapper}>
          {imageUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={imageUrl} alt={title} className={styles.image} />
          ) : (
            <div className={styles.placeholderImage}>
              <span className={styles.placeholderText}>Event</span>
            </div>
          )}
          <div className={styles.categoryBadge}>
            <Badge variant="primary">{category}</Badge>
          </div>
        </div>
        <div className={styles.content}>
          <h3 className={styles.title}>{title}</h3>
          
          <div className={styles.details}>
            <div className={styles.detailItem}>
              <Calendar size={16} className={styles.icon} />
              <span className={styles.detailText}>{formattedDate}</span>
            </div>
            <div className={styles.detailItem}>
              <MapPin size={16} className={styles.icon} />
              <span className={styles.detailText}>{venueName}</span>
            </div>
          </div>
          
          <div className={styles.footer}>
            <span className={styles.priceLabel}>Mulai dari</span>
            <span className={styles.priceValue}>{formattedPrice}</span>
          </div>
        </div>
      </Card>
    </Link>
  );
};
