import { useEffect, useRef, useState } from 'react';

interface UseLiveUpdatesOptions {
  enabled: boolean;
  interval?: number;
  onUpdate: () => void | Promise<void>;
}

/**
 * Hook for live updates via polling
 * Can be extended to use WebSocket in the future
 */
export const useLiveUpdates = ({ enabled, interval = 5000, onUpdate }: UseLiveUpdatesOptions) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const performUpdate = async () => {
      if (!isMountedRef.current) return;
      
      setIsUpdating(true);
      try {
        await onUpdate();
      } catch (error) {
        console.error('Live update failed:', error);
      } finally {
        if (isMountedRef.current) {
          setIsUpdating(false);
        }
      }
    };

    // Initial update
    performUpdate();

    // Set up polling
    intervalRef.current = setInterval(performUpdate, interval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [enabled, interval, onUpdate]);

  return { isUpdating };
};

/**
 * Mock WebSocket hook for future implementation
 * Currently uses polling but provides WebSocket-like interface
 */
export const useWebSocketUpdates = (url: string, enabled: boolean) => {
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!enabled) {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      return;
    }

    // Mock WebSocket - in production, use real WebSocket
    // For demo, we'll simulate WebSocket behavior with polling
    const mockConnect = () => {
      setIsConnected(true);
      // In real implementation:
      // const ws = new WebSocket(url);
      // ws.onopen = () => setIsConnected(true);
      // ws.onmessage = (event) => handleMessage(event.data);
      // ws.onclose = () => setIsConnected(false);
      // wsRef.current = ws;
    };

    mockConnect();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      setIsConnected(false);
    };
  }, [url, enabled]);

  return { isConnected };
};

