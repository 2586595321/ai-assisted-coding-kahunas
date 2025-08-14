/**
 * Mock Analytics Dataset Generator
 * 
 * Provides deterministic mock data for analytics testing and development.
 * Uses a seeded RNG for repeatable results across test runs.
 */

/**
 * Analytics dataset structure matching the existing codebase patterns
 */
export type AnalyticsDataset = {
  totals: {
    sessions: number;
    activeClients: number;
    revenue: number;         // in cents
    completionRate: number;  // 0..1
    avgSessionDuration: number; // minutes
  };
  byDay: Array<{ date: string; sessions: number; revenue: number }>;
  byType: Array<{ type: string; sessions: number; avgDuration: number }>;
  retention: Array<{ week: number; retainedPct: number }>; // 0..1
};

/**
 * Seeded random number generator for deterministic results
 * @param seed - Initial seed value
 * @returns Function that returns random numbers between 0 and 1
 */
function rng(seed: number) {
  return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2**32;
}

/**
 * Generate a random integer between min and max (inclusive)
 */
function randomInt(min: number, max: number, rand: () => number): number {
  return Math.floor(rand() * (max - min + 1)) + min;
}

/**
 * Generate a random float between min and max
 */
function randomFloat(min: number, max: number, rand: () => number): number {
  return min + (rand() * (max - min));
}

/**
 * Generate mock analytics data with realistic patterns
 * 
 * @param opts - Configuration options
 * @param opts.days - Number of days to generate (default: 90)
 * @param opts.seed - Random seed for deterministic results (default: 42)
 * @param opts.clients - Number of active clients (default: 15)
 * @returns Generated analytics dataset
 */
export function generateMockAnalytics(opts?: { 
  days?: number; 
  seed?: number; 
  clients?: number; 
}): AnalyticsDataset {
  const days = opts?.days ?? 90;
  const seed = opts?.seed ?? 42;
  const clients = opts?.clients ?? 15;
  
  const rand = rng(seed);
  
  // Generate daily data with realistic patterns
  const byDay: Array<{ date: string; sessions: number; revenue: number }> = [];
  const today = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Weekend dip (Saturday = 6, Sunday = 0)
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isMidWeek = dayOfWeek >= 2 && dayOfWeek <= 4;
    
    // Base sessions with weekly pattern
    let baseSessions = randomInt(8, 15, rand);
    if (isWeekend) baseSessions = Math.floor(baseSessions * 0.6); // 40% reduction on weekends
    if (isMidWeek) baseSessions = Math.floor(baseSessions * 1.2); // 20% increase mid-week
    
    // Add some randomness
    const sessions = Math.max(1, baseSessions + randomInt(-2, 3, rand));
    
    // Revenue correlates with sessions (avg $75 per session)
    const avgSessionPrice = 7500; // $75.00 in cents
    const revenue = sessions * avgSessionPrice + randomInt(-1000, 1000, rand);
    
    byDay.push({
      date: date.toISOString().split('T')[0], // YYYY-MM-DD format
      sessions,
      revenue: Math.max(0, revenue)
    });
  }
  
  // Generate session type data
  const sessionTypes = [
    { name: "Assessment", avgDuration: 60, sessions: 0 },
    { name: "Coaching", avgDuration: 45, sessions: 0 },
    { name: "Follow-up", avgDuration: 30, sessions: 0 },
    { name: "Group", avgDuration: 90, sessions: 0 },
    { name: "Consultation", avgDuration: 75, sessions: 0 }
  ];
  
  // Distribute sessions across types
  const totalSessions = byDay.reduce((sum, day) => sum + day.sessions, 0);
  let remainingSessions = totalSessions;
  
  for (let i = 0; i < sessionTypes.length - 1; i++) {
    const maxSessions = Math.floor(remainingSessions * 0.4); // Max 40% per type
    const sessions = randomInt(Math.floor(maxSessions * 0.3), maxSessions, rand);
    sessionTypes[i].sessions = sessions;
    remainingSessions -= sessions;
  }
  
  // Assign remaining sessions to last type
  sessionTypes[sessionTypes.length - 1].sessions = remainingSessions;
  
  const byType = sessionTypes
    .filter(type => type.sessions > 0)
    .map(type => ({
      type: type.name,
      sessions: type.sessions,
      avgDuration: type.avgDuration + randomInt(-5, 5, rand)
    }));
  
  // Generate retention data (8-12 weekly points with gentle decay)
  const retentionWeeks = randomInt(8, 12, rand);
  const retention: Array<{ week: number; retainedPct: number }> = [];
  
  for (let week = 1; week <= retentionWeeks; week++) {
    // Start at 60% retention, decay to 35%
    const baseRetention = 0.6 - (week - 1) * 0.025;
    const noise = randomFloat(-0.05, 0.05, rand);
    const retainedPct = Math.max(0.1, Math.min(1.0, baseRetention + noise));
    
    retention.push({
      week,
      retainedPct: Math.round(retainedPct * 100) / 100 // Round to 2 decimal places
    });
  }
  
  // Calculate totals from the generated data
  const totalSessionsCalculated = byDay.reduce((sum, day) => sum + day.sessions, 0);
  const totalRevenue = byDay.reduce((sum, day) => sum + day.revenue, 0);
  const avgSessionDuration = byType.reduce((sum, type) => sum + (type.avgDuration * type.sessions), 0) / totalSessionsCalculated;
  
  // Completion rate between 78-95%
  const completionRate = randomFloat(0.78, 0.95, rand);
  
  return {
    totals: {
      sessions: totalSessionsCalculated,
      activeClients: clients,
      revenue: totalRevenue,
      completionRate: Math.round(completionRate * 100) / 100,
      avgSessionDuration: Math.round(avgSessionDuration)
    },
    byDay,
    byType,
    retention
  };
}

/**
 * Default mock analytics dataset for last 90 days with seed 42
 */
export const MOCK_ANALYTICS: AnalyticsDataset = generateMockAnalytics({
  days: 90,
  seed: 42,
  clients: 15
});

/**
 * Additional preset datasets for common testing scenarios
 */
export const MOCK_ANALYTICS_30D = generateMockAnalytics({
  days: 30,
  seed: 42,
  clients: 12
});

export const MOCK_ANALYTICS_7D = generateMockAnalytics({
  days: 7,
  seed: 42,
  clients: 8
});

export const MOCK_ANALYTICS_HIGH_GROWTH = generateMockAnalytics({
  days: 90,
  seed: 123,
  clients: 25
});

export const MOCK_ANALYTICS_SMALL_PRACTICE = generateMockAnalytics({
  days: 90,
  seed: 456,
  clients: 5
});

// Usage example:
// import { MOCK_ANALYTICS, generateMockAnalytics } from "@/tests/fixtures/analytics.mock"
// const data = MOCK_ANALYTICS // or generateMockAnalytics({ days: 60, seed: 7 }) 