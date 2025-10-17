import { useState, useEffect } from 'react';
import { HermesClient } from '@pythnetwork/hermes-client';
import { PythConnection, getPythProgramKeyForCluster, getPythClusterApiUrl } from '@pythnetwork/client';
import type { OracleUI } from '@/lib/types';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { POOL_CONFIG } from '@/utils/constants';
import { Connection } from '@solana/web3.js';

export const usePythFeed = (priceId: string | undefined) => {
  const { pythMode } = useSettingsStore();

  const [price, setPrice] = useState<OracleUI>({
    price: '0', conf: '0', expo: 0, publish_time: 0
  });
  const [status, setStatus] = useState<'connecting' | 'connected' | 'error'>('connecting');

  const token = POOL_CONFIG.tokens.find(t => t.pythId === priceId);
  const custody = POOL_CONFIG.custodies.find(c => c.symbol === token?.symbol);

  useEffect(() => {
    if (!priceId || !token || !custody) return;
    let pythConnection: HermesClient | PythConnection | null = null;
    let eventSource: EventSource | null = null;
    let isMounted = true;

    const connect = async () => {
      try {
        setStatus('connecting');

        if (pythMode === 'hermes') {
          // Use pythId for Hermes
          const pythUrl = 'https://hermes.pyth.network';
          pythConnection = new HermesClient(pythUrl);
          eventSource = await pythConnection.getPriceUpdatesStream([priceId]);
          
          eventSource.onmessage = (event) => {
            try {
              const priceData = JSON.parse(event.data);
              if (isMounted) {
                setPrice(priceData.parsed[0].price);
                setStatus('connected');
              }
            } catch (error) {
              console.error("Error parsing price data:", error);
              setStatus('error');
            }
          };
          
          eventSource.onerror = () => setStatus('error');
        } else {
          // Use Pythnet connection directly
          const pythnetConnection = new Connection(getPythClusterApiUrl('pythnet'));
          const pythTicker = token.pythTicker;
          pythConnection = new PythConnection(
            pythnetConnection,
            getPythProgramKeyForCluster('pythnet'),
          );

          pythConnection.onPriceChange((product, price) => {
            if (product.symbol === pythTicker) {
              if (isMounted) {
                setPrice({
                  price: price.aggregate.priceComponent.toString(),
                  conf: price.aggregate.confidence.toString(),
                  expo: price.exponent,
                  publish_time: Number(price.timestamp)
                });
                setStatus('connected');
              }
            }
          });

          await pythConnection.start();
          console.log('Pythnet connection started');
          return pythConnection;
        }
      } catch (error) {
        console.error("Failed to establish Pyth connection:", error);
        setStatus('error');
        return null;
      }
    };

    connect().then(conn => {
      if (conn instanceof PythConnection) {
        pythConnection = conn;
      }
    });

    return () => {
      isMounted = false;
      if (eventSource) eventSource.close();
      if (pythConnection instanceof PythConnection) pythConnection.stop();
    };
  }, [priceId, pythMode]);

  return { price, status, custody };
};