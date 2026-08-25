import { useEffect, useRef } from 'react';

export const usePerformanceMonitor = (componentName, enabled = false) => {
  const renderCount = useRef(0);
  const mountTime = useRef(Date.now());

  useEffect(() => {
    if (!enabled) return;

    renderCount.current += 1;
    const now = Date.now();
    const timeSinceMount = now - mountTime.current;

    console.log(
      `[Performance] ${componentName} - Render #${renderCount.current} - ${timeSinceMount}ms since mount`
    );

    // Log performance metrics
    if (typeof performance !== 'undefined' && performance.memory) {
      const memoryInfo = performance.memory;
      console.log(
        `[Memory] ${componentName} - Used: ${Math.round(memoryInfo.usedJSHeapSize / 1048576)}MB - Limit: ${Math.round(memoryInfo.jsHeapSizeLimit / 1048576)}MB`
      );
    }
  });

  useEffect(() => {
    if (!enabled) return;

    const startTime = performance.now();
    return () => {
      const endTime = performance.now();
      console.log(
        `[Performance] ${componentName} - Unmounted after ${Math.round(endTime - startTime)}ms - Total renders: ${renderCount.current}`
      );
    };
  }, [componentName, enabled]);
};

export const logMarketUpdate = (stats) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(
      `[Market Update] Status: ${stats.marketStatus} | Avg Change: ${stats.avgChange.toFixed(2)}% | Gainers: ${stats.gainers} | Losers: ${stats.losers}`
    );
  }
};

export const logRenderTime = (action, startTime) => {
  if (process.env.NODE_ENV === 'development') {
    const endTime = performance.now();
    console.log(`[Render Time] ${action}: ${Math.round(endTime - startTime)}ms`);
  }
};