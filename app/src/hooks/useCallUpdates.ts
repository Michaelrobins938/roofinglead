/**
 * Real-time Call Status Hook
 * Custom hook for real-time AI call updates
 */

'use client';

import { useState, useEffect, useCallback } from 'react';

interface CallUpdate {
  callId: string;
  status: string;
  eventType: string;
  message?: string;
  data?: any;
  timestamp: string;
}

interface UseCallUpdatesOptions {
  callId?: string;
  enabled?: boolean;
}

interface CallUpdatesHook {
  updates: CallUpdate[];
  isConnected: boolean;
  error: string | null;
  subscribeToCall: (callId: string) => void;
  unsubscribeFromCall: (callId: string) => void;
}

export function useCallUpdates(options: UseCallUpdatesOptions = {}): CallUpdatesHook {
  const [updates, setUpdates] = useState<CallUpdate[]>([]);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [ws, setWs] = useState<WebSocket | null>(null);
  
  const { callId, enabled = true } = options;

  const connectWebSocket = useCallback(() => {
    if (!enabled) return;
    
    try {
      // Using VERCEL_URL or localhost for development
      const wsUrl = process.env.NODE_ENV === 'production'
        ? `wss://${window.location.hostname}/api/call-updates`
        : `ws://localhost:3000/api/call-updates`;
      
      const websocket = new WebSocket(wsUrl);
      
      websocket.onopen = () => {
        setIsConnected(true);
        setError(null);
        
        // Subscribe to specific call if provided
        if (callId) {
          websocket.send(JSON.stringify({
            type: 'subscribe',
            callId: callId
          }));
        }
      };
      
      websocket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'call_update') {
            const update: CallUpdate = {
              callId: data.callId,
              status: data.status,
              eventType: data.eventType,
              message: data.message,
              data: data.data,
              timestamp: data.timestamp || new Date().toISOString()
            };
            
            setUpdates(prev => [update, ...prev.slice(0, 9)]); // Keep only last 10 updates
          }
        } catch (parseError) {
          console.error('Error parsing WebSocket message:', parseError);
        }
      };
      
      websocket.onerror = (err) => {
        console.error('WebSocket error:', err);
        setError('Connection error');
        setIsConnected(false);
      };
      
      websocket.onclose = () => {
        setIsConnected(false);
        // Attempt to reconnect after 3 seconds if still enabled
        if (enabled) {
          setTimeout(connectWebSocket, 3000);
        }
      };
      
      setWs(websocket);
    } catch (wsError) {
      console.error('Error creating WebSocket connection:', wsError);
      setError('Failed to establish connection');
    }
  }, [callId, enabled]);

  useEffect(() => {
    if (typeof window === 'undefined') return; // Only run in browser
    
    connectWebSocket();
    
    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [connectWebSocket]); // Removed ws from the dependency array to avoid infinite reconnections

  const subscribeToCall = useCallback((callId: string) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'subscribe',
        callId
      }));
    }
  }, [ws]);

  const unsubscribeFromCall = useCallback((callId: string) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'unsubscribe',
        callId
      }));
    }
  }, [ws]);

  return {
    updates,
    isConnected,
    error,
    subscribeToCall,
    unsubscribeFromCall
  };
}
