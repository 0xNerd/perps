import { PriceFeedResponse } from '@/app/api/priceFeed/route';
import { PriceServiceConnection } from '@pythnetwork/price-service-client';


export const fetchPriceFeed = async (
    interval: string = '15m',
    pair: string = 'SOL/USD',
    timeFrom?: number,
    timeTo?: number
  ): Promise<PriceFeedResponse> => {
    // Ensure timestamps are in seconds and not in the future
    const currentTime = Math.floor(Date.now() / 1000);
    const from = timeFrom ? Math.min(Math.floor(timeFrom), currentTime) : currentTime - (24 * 60 * 60);
    const to = timeTo ? Math.min(Math.floor(timeTo), currentTime) : currentTime;

    const url = new URL('/api/priceFeed', window.location.origin);
    url.searchParams.append('type', interval);
    url.searchParams.append('pair', pair);
    url.searchParams.append('time_from', from.toString());
    url.searchParams.append('time_to', to.toString());
    
    const response = await fetch(url.toString());
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch price feed: ${errorText}`);
    }
    const data = await response.json();
    return data;
};

export const fetchSolPrice = async () => {
    const connection = new PriceServiceConnection('https://hermes.pyth.network');
    const priceIds = [
        "ef0d8b6fda2ceba41da15d4095d1da392a0d2f8ed0c6c7bc0f4cfac8c280b56d", // SOL/USD price id
    ];
    const formatPrice = (price: any, expo: number) => {
      // Adjust price according to the exponent
      return parseFloat(price) * Math.pow(10, expo);
    };

    const currentPrices = await connection.getLatestPriceFeeds(priceIds);
    if (!currentPrices?.[0]) {
      throw new Error('Failed to fetch SOL price');
    }

    const priceData = currentPrices[0].getEmaPriceUnchecked();
    const solPrice = formatPrice(priceData.price, priceData.expo);

    return solPrice;
}
