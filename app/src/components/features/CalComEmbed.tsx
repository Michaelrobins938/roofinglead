"use client";

import { useEffect, useRef } from 'react';

interface CalComEmbedProps {
  username: string;
  eventTypeSlug?: string;
  options?: {
    hideEventTypeDetails?: boolean;
    theme?: 'light' | 'dark';
    layout?: 'month_view' | 'week_view' | 'column_view';
    height?: string;
    width?: string;
  };
  onBookingCreated?: (booking: any) => void;
}

export function CalComEmbed({ 
  username, 
  eventTypeSlug, 
  options = {},
  onBookingCreated 
}: CalComEmbedProps) {
  const calRef = useRef<HTMLDivElement>(null);
  const calInstance = useRef<any>(null);

  useEffect(() => {
    // Load Cal.com embed script
    const script = document.createElement('script');
    script.src = 'https://app.cal.com/embed/embed.js';
    script.async = true;
    
    script.onload = () => {
      if (window.Cal && calRef.current) {
        // Initialize Cal.com embed
        calInstance.current = window.Cal('init', {
          origin: 'https://cal.com',
          selector: calRef.current,
          calLink: username,
          eventType: eventTypeSlug,
          hideEventTypeDetails: options.hideEventTypeDetails || false,
          layout: options.layout || 'month_view',
          theme: options.theme || 'light',
          styles: {
            branding: {
              brandColor: '#D4AF37', // Gold color matching your theme
            },
          },
          config: {
            name: 'Forsythe Demo Booking',
            email: '',
            eventType: eventTypeSlug || '',
          },
        });

        // Listen for booking events
        window.Cal('on', {
          action: 'bookingSuccessful',
          callback: (e: any) => {
            console.log('Cal.com booking successful:', e.detail);
            if (onBookingCreated) {
              onBookingCreated(e.detail);
            }
          },
        });

        window.Cal('on', {
          action: 'linkReady',
          callback: () => {
            console.log('Cal.com embed ready');
          },
        });
      }
    };

    document.head.appendChild(script);

    return () => {
      // Cleanup
      if (calInstance.current && window.Cal) {
        window.Cal('destroy');
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [username, eventTypeSlug, options, onBookingCreated]);

  return (
    <div 
      ref={calRef}
      style={{
        width: options.width || '100%',
        height: options.height || '600px',
        overflow: 'scroll',
      }}
      className="border rounded-lg"
    />
  );
}

// Extend Window interface for Cal.com
declare global {
  interface Window {
    Cal: (action: string, options?: any) => any;
  }
}

export default CalComEmbed;
