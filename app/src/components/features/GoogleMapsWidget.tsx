'use client';

import { useEffect, useRef, useState } from 'react';

interface GoogleMapsWidgetProps {
  contextToken: string;
  className?: string;
  apiKey?: string;
}

export function GoogleMapsWidget({ contextToken, className, apiKey }: GoogleMapsWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const mapsApiKey = apiKey || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    if (!contextToken || !mapsApiKey) {
      console.warn('Google Maps Widget: Missing contextToken or API key');
      return;
    }

    // Check if script is already loaded
    if (window.google?.maps) {
      renderWidget();
      return;
    }

    // Check if script is already being loaded
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existingScript) {
      existingScript.addEventListener('load', renderWidget);
      return;
    }

    // Load Google Maps JavaScript API
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${mapsApiKey}&libraries=places&loading=async`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      setIsLoaded(true);
      renderWidget();
    };
    script.onerror = () => {
      console.error('Failed to load Google Maps API');
    };
    document.head.appendChild(script);

    function renderWidget() {
      if (!containerRef.current || !contextToken) return;

      // Clear existing content
      containerRef.current.innerHTML = '';

      // Create the contextual Places widget element
      const widget = document.createElement('gmp-place-contextual');
      widget.setAttribute('context-token', contextToken);
      widget.style.width = '100%';
      widget.style.height = '400px';
      widget.style.display = 'block';
      
      containerRef.current.appendChild(widget);
    }

    return () => {
      // Cleanup
      if (existingScript) {
        existingScript.removeEventListener('load', renderWidget);
      }
    };
  }, [contextToken, mapsApiKey]);

  if (!mapsApiKey) {
    return (
      <div className={className || 'w-full h-[400px] rounded-lg border border-gray-200 flex items-center justify-center bg-gray-50'}>
        <p className="text-gray-500 text-sm">
          Google Maps API key not configured. Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to your environment variables.
        </p>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef} 
      className={className || 'w-full h-[400px] rounded-lg border border-gray-200 overflow-hidden bg-gray-50'}
    >
      {!isLoaded && !window.google?.maps && (
        <div className="w-full h-full flex items-center justify-center">
          <p className="text-gray-500 text-sm">Loading Google Maps...</p>
        </div>
      )}
    </div>
  );
}

