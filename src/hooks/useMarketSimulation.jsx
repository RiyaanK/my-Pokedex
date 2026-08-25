import { useState, useEffect, useCallback, useRef, useMemo } from 'react';

// Market simulation hook for dynamic pricing
export const useMarketSimulation = (pokemonList, updateInterval = 30000) => {
  const [marketData, setMarketData] = useState({});
  const [marketStatus, setMarketStatus] = useState('stable');
  const [lastUpdate, setLastUpdate] = useState(null);
  const [marketCycle, setMarketCycle] = useState('neutral'); // bull, bear, neutral
  const intervalRef = useRef(null);
  const previousMarketDataRef = useRef({});
  const cycleRef = useRef('neutral');

  // Calculate volatility based on Pokémon characteristics (realistic crypto-style volatility)
  const calculateVolatility = useCallback((pokemon) => {
    const { types, legendary, mythical } = pokemon;
    
    // Realistic volatility percentages based on asset class
    // Blue chip (stable): 1-2% daily volatility
    // Mid-cap: 3-5% daily volatility
    // Small-cap: 5-10% daily volatility
    // High-growth: 10-20% daily volatility
    
    let volatility = 0.02; // Base 2% daily volatility (blue chip)
    
    // Mythical are like major cryptocurrencies (Bitcoin/Ethereum) - 3-5%
    if (mythical) volatility = 0.04;
    // Legendary are like mid-cap coins - 4-6%
    else if (legendary) volatility = 0.05;
    
    // Dragon types are high-growth tokens - 6-8%
    if (types.includes('dragon')) volatility = Math.max(volatility, 0.07);
    
    // Psychic and Ghost are popular altcoins - 5-7%
    if (types.includes('psychic') || types.includes('ghost')) {
      volatility = Math.max(volatility, 0.06);
    }
    
    // Electric types (Pikachu effect) - higher volatility due to speculation
    if (types.includes('electric')) {
      volatility = Math.max(volatility, 0.05);
    }
    
    return volatility;
  }, []);

  // Calculate initial demand based on Pokémon characteristics
  const calculateInitialDemand = useCallback((pokemon) => {
    const { types, id } = pokemon;
    
    let demand = 0.5; // Base demand
    
    // Popular types have higher demand (like popular crypto tokens)
    if (types.includes('fire') || types.includes('water') || types.includes('electric')) {
      demand += 0.25;
    }
    
    // Vintage Pokémon (Gen 1) have collector demand (like Bitcoin)
    if (id <= 151) demand += 0.20;
    
    // Rare types have speculative demand
    if (types.includes('dragon')) demand += 0.15;
    
    return Math.min(demand, 1.0);
  }, []);

  // Market cycle simulation (bull/bear markets like crypto)
  const updateMarketCycle = useCallback(() => {
    const cycles = ['bull', 'bear', 'neutral'];
    const weights = [0.3, 0.2, 0.5]; // 30% bull, 20% bear, 50% neutral
    
    const random = Math.random();
    let cumulative = 0;
    let newCycle = 'neutral';
    
    for (let i = 0; i < cycles.length; i++) {
      cumulative += weights[i];
      if (random < cumulative) {
        newCycle = cycles[i];
        break;
      }
    }
    
    // Smooth transitions - less likely to switch frequently
    if (cycleRef.current !== newCycle && Math.random() > 0.3) {
      setMarketCycle(newCycle);
      cycleRef.current = newCycle;
    }
  }, []);

  // Initialize market data for Pokémon
  useEffect(() => {
    if (pokemonList.length === 0) return;

    const initialMarketData = {};
    pokemonList.forEach(pokemon => {
      // Ensure pokemon has a price before using it
      const basePrice = pokemon.price || 0.50; // Fallback to realistic TCG price
      
      initialMarketData[pokemon.id] = {
        basePrice: basePrice,
        currentPrice: basePrice,
        priceHistory: [basePrice],
        priceChange: 0,
        priceChangePercent: 0,
        trend: 'neutral',
        volatility: calculateVolatility(pokemon),
        demand: calculateInitialDemand(pokemon),
        volume: 1000, // Initial trading volume
        liquidity: 0.5 // Market liquidity (0-1)
      };
    });
    
    setMarketData(initialMarketData);
    setLastUpdate(new Date());
    previousMarketDataRef.current = initialMarketData;
  }, [pokemonList, calculateVolatility, calculateInitialDemand]);

  // Simulate market movement with realistic crypto patterns
  const simulateMarketMovement = useCallback(() => {
    // Update market cycle periodically
    updateMarketCycle();
    
    setMarketData(prevData => {
      const newData = { ...prevData };
      let marketTrend = 0;
      let updateCount = 0;
      
      // Market bias based on cycle (realistic crypto market behavior)
      const marketBias = marketCycle === 'bull' ? 0.03 : 
                         marketCycle === 'bear' ? -0.02 : 0.005;
      
      // Random market noise (news events, sentiment)
      const marketNoise = (Math.random() - 0.5) * 0.01;
      
      // Only update a subset of Pokémon per cycle for better performance
      const pokemonIds = Object.keys(newData);
      const batchSize = Math.min(pokemonIds.length, 50);
      const shuffledIds = pokemonIds.sort(() => Math.random() - 0.5).slice(0, batchSize);
      
      shuffledIds.forEach(pokemonId => {
        const pokemonData = newData[pokemonId];
        const { volatility, demand, basePrice, liquidity } = pokemonData;
        
        // Realistic price movement formula
        // Price change = (market bias + individual volatility + demand influence + noise)
        
        // Individual volatility (random within range)
        const randomChange = (Math.random() - 0.5) * 2 * volatility;
        
        // Demand influence (higher demand = upward pressure)
        const demandInfluence = (demand - 0.5) * 0.03;
        
        // Liquidity effect (low liquidity = higher volatility)
        const liquidityEffect = (1 - liquidity) * 0.02 * (Math.random() - 0.5);
        
        // Total change percentage
        const totalChangePercent = randomChange + demandInfluence + marketBias + marketNoise + liquidityEffect;
        
        // Calculate new price
        const priceChangeAmount = basePrice * (totalChangePercent / 100);
        let newPrice = pokemonData.currentPrice + priceChangeAmount;
        
        // Realistic price bounds (can go down 80% or up 500% like crypto)
        const minPrice = Math.max(basePrice * 0.2, 0.10); // Never below $0.10
        const maxPrice = basePrice * 5.0; // Never above 5x base
        newPrice = Math.max(minPrice, Math.min(maxPrice, newPrice));
        
        // Round to nearest 5 cents (realistic TCG pricing)
        newPrice = Math.round(newPrice / 0.05) * 0.05;
        
        // Only update if price actually changed significantly (>0.01)
        if (Math.abs(newPrice - pokemonData.currentPrice) > 0.01) {
          // Calculate change from previous price
          const priceChange = newPrice - pokemonData.currentPrice;
          const priceChangePercent = (priceChange / pokemonData.currentPrice) * 100;
          
          // Determine trend based on significant movement
          let trend = 'neutral';
          if (priceChangePercent > 1.0) trend = 'up';
          else if (priceChangePercent < -1.0) trend = 'down';
          
          // Update price history (keep last 10 prices)
          const newHistory = [...pokemonData.priceHistory, newPrice].slice(-10);
          
          // Update demand based on price movement (momentum trading)
          const momentum = trend === 'up' ? 0.03 : trend === 'down' ? -0.03 : 0;
          const newDemand = Math.max(0.1, Math.min(1.0, demand + momentum));
          
          // Update trading volume based on volatility and trend
          const volumeMultiplier = trend === 'up' ? 1.5 : trend === 'down' ? 1.3 : 1.0;
          const newVolume = Math.round(1000 * volumeMultiplier * (1 + volatility * 10));
          
          // Update liquidity based on trading activity
          const newLiquidity = Math.min(1.0, liquidity + (newVolume / 100000));
          
          newData[pokemonId] = {
            ...pokemonData,
            currentPrice: newPrice,
            priceHistory: newHistory,
            priceChange,
            priceChangePercent,
            trend,
            demand: newDemand,
            volume: newVolume,
            liquidity: newLiquidity
          };
          
          marketTrend += priceChangePercent;
          updateCount++;
        }
      });
      
      // Update overall market status
      if (updateCount > 0) {
        const avgMarketTrend = marketTrend / updateCount;
        setMarketStatus(avgMarketTrend > 2.0 ? 'bull' : avgMarketTrend < -2.0 ? 'bear' : 'stable');
        setLastUpdate(new Date());
      }
      
      return newData;
    });
  }, [marketCycle, updateMarketCycle]);

  // Start market simulation
  useEffect(() => {
    if (Object.keys(marketData).length === 0) return;

    // Initial simulation
    simulateMarketMovement();

    // Set up interval for periodic updates
    intervalRef.current = setInterval(() => {
      simulateMarketMovement();
    }, updateInterval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [marketData, simulateMarketMovement, updateInterval]);

  // Force market update (for manual refresh)
  const forceUpdate = useCallback(() => {
    simulateMarketMovement();
  }, [simulateMarketMovement]);

  // Memoized getters for performance
  const getCurrentPrice = useCallback((pokemonId) => {
    return marketData[pokemonId]?.currentPrice || 0;
  }, [marketData]);

  const getPriceChange = useCallback((pokemonId) => {
    return marketData[pokemonId]?.priceChange || 0;
  }, [marketData]);

  const getPriceChangePercent = useCallback((pokemonId) => {
    return marketData[pokemonId]?.priceChangePercent || 0;
  }, [marketData]);

  const getTrend = useCallback((pokemonId) => {
    return marketData[pokemonId]?.trend || 'neutral';
  }, [marketData]);

  // Memoized market stats calculation
  const getMarketStats = useCallback(() => {
    const prices = Object.values(marketData).map(data => data.currentPrice);
    const changes = Object.values(marketData).map(data => data.priceChangePercent);
    
    if (prices.length === 0) return null;
    
    // Filter out invalid values
    const validPrices = prices.filter(price => typeof price === 'number' && !isNaN(price));
    const validChanges = changes.filter(change => typeof change === 'number' && !isNaN(change));
    
    if (validPrices.length === 0) return null;
    
    const avgPrice = validPrices.reduce((sum, price) => sum + price, 0) / validPrices.length;
    const avgChange = validChanges.length > 0 
      ? validChanges.reduce((sum, change) => sum + change, 0) / validChanges.length 
      : 0;
    const gainers = validChanges.filter(change => change > 0).length;
    const losers = validChanges.filter(change => change < 0).length;
    
    // Calculate total volume
    const totalVolume = Object.values(marketData).reduce((sum, data) => sum + (data.volume || 0), 0);
    
    return {
      avgPrice,
      avgChange,
      gainers,
      losers,
      totalPokémon: validPrices.length,
      marketCap: validPrices.reduce((sum, price) => sum + price, 0) * 10000, // Assume 10k units each
      totalVolume,
      marketCycle
    };
  }, [marketData, marketCycle]);

  return {
    marketData,
    marketStatus,
    lastUpdate,
    marketCycle,
    getCurrentPrice,
    getPriceChange,
    getPriceChangePercent,
    getTrend,
    getMarketStats,
    forceUpdate
  };
};