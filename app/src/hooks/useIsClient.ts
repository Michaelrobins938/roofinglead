import { useEffect, useState } from 'react';

/**
 * Hook to determine if we're on the client side
 * Returns false during SSR, true after hydration
 */
export function useIsClient() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return isClient;
}
