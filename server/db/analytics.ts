import { getDb } from "../db";
import { sql } from "drizzle-orm";

/**
 * Track a search impression (video appeared in search results)
 */
export async function trackSearchImpression(
  creatorId: number,
  videoId: number,
  searchTerm: string,
  position: number,
  sessionId?: string,
  userId?: number
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Analytics] Cannot track impression: database not available");
    return;
  }
  
  try {
    // Using raw SQL for custom table not in schema
    const query = sql`
      INSERT INTO searchAnalytics 
      (creatorId, videoId, searchTerm, eventType, position, sessionId, userId, timestamp)
      VALUES (${creatorId}, ${videoId}, ${searchTerm}, 'impression', ${position}, ${sessionId || null}, ${userId || null}, NOW())
    `;
    await db.execute(query);
  } catch (error) {
    console.error("Error tracking search impression:", error);
  }
}

/**
 * Track a search click (user clicked on video from search results)
 */
export async function trackSearchClick(
  creatorId: number,
  videoId: number,
  searchTerm: string,
  sessionId?: string,
  userId?: number
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Analytics] Cannot track click: database not available");
    return;
  }
  
  try {
    const query = sql`
      INSERT INTO searchAnalytics 
      (creatorId, videoId, searchTerm, eventType, sessionId, userId, timestamp)
      VALUES (${creatorId}, ${videoId}, ${searchTerm}, 'click', ${sessionId || null}, ${userId || null}, NOW())
    `;
    await db.execute(query);
  } catch (error) {
    console.error("Error tracking search click:", error);
  }
}

/**
 * Get top search terms by clicks for a creator
 */
export async function getTopSearchTermsByClicks(
  creatorId: number,
  limit: number = 20,
  offset: number = 0
) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const query = sql`
      SELECT 
        searchTerm,
        totalClicks,
        totalImpressions,
        ctr,
        avgPosition,
        uniqueUsers,
        topVideoId
      FROM searchTermMetrics
      WHERE creatorId = ${creatorId}
      ORDER BY totalClicks DESC
      LIMIT ${limit} OFFSET ${offset}
    `;
    
    const results = await db.execute(query);
    return results as any[];
  } catch (error) {
    console.error("Error getting top search terms:", error);
    return [];
  }
}

/**
 * Get search term metrics for a specific term
 */
export async function getSearchTermMetrics(
  creatorId: number,
  searchTerm: string
) {
  const db = await getDb();
  if (!db) return null;
  
  try {
    const query = sql`
      SELECT 
        searchTerm,
        totalClicks,
        totalImpressions,
        ctr,
        avgPosition,
        uniqueUsers,
        topVideoId,
        lastUpdated
      FROM searchTermMetrics
      WHERE creatorId = ${creatorId} AND searchTerm = ${searchTerm}
      LIMIT 1
    `;
    
    const results = await db.execute(query);
    return (results as any[])?.[0] || null;
  } catch (error) {
    console.error("Error getting search term metrics:", error);
    return null;
  }
}

/**
 * Get search trends for a specific search term over time
 */
export async function getSearchTermTrends(
  creatorId: number,
  searchTerm: string,
  startDate?: string,
  endDate?: string
) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    let query = sql`
      SELECT 
        date,
        impressions,
        clicks,
        ctr,
        uniqueUsers
      FROM searchTermTrends
      WHERE creatorId = ${creatorId} AND searchTerm = ${searchTerm}
    `;
    
    if (startDate) {
      query = sql`${query} AND date >= ${startDate}`;
    }
    if (endDate) {
      query = sql`${query} AND date <= ${endDate}`;
    }
    
    query = sql`${query} ORDER BY date ASC`;
    
    const results = await db.execute(query);
    return results as any[];
  } catch (error) {
    console.error("Error getting search term trends:", error);
    return [];
  }
}

/**
 * Get daily search performance for a creator
 */
export async function getDailySearchPerformance(
  creatorId: number,
  startDate?: string,
  endDate?: string
) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    let query = sql`
      SELECT 
        date,
        totalImpressions,
        totalClicks,
        ctr,
        uniqueSearchTerms,
        uniqueUsers,
        topSearchTerm
      FROM searchPerformanceDaily
      WHERE creatorId = ${creatorId}
    `;
    
    if (startDate) {
      query = sql`${query} AND date >= ${startDate}`;
    }
    if (endDate) {
      query = sql`${query} AND date <= ${endDate}`;
    }
    
    query = sql`${query} ORDER BY date DESC`;
    
    const results = await db.execute(query);
    return results as any[];
  } catch (error) {
    console.error("Error getting daily search performance:", error);
    return [];
  }
}

/**
 * Get search performance summary for a creator
 */
export async function getSearchPerformanceSummary(
  creatorId: number,
  days: number = 30
) {
  const db = await getDb();
  if (!db) {
    return {
      totalImpressions: 0,
      totalClicks: 0,
      avgCTR: 0,
      activeDays: 0,
      totalUniqueUsers: 0,
      uniqueSearchTerms: 0,
    };
  }
  
  try {
    const query = sql`
      SELECT 
        SUM(totalImpressions) as totalImpressions,
        SUM(totalClicks) as totalClicks,
        AVG(ctr) as avgCTR,
        COUNT(DISTINCT date) as activeDays,
        SUM(uniqueUsers) as totalUniqueUsers,
        COUNT(DISTINCT searchTerm) as uniqueSearchTerms
      FROM searchPerformanceDaily
      WHERE creatorId = ${creatorId}
      AND date >= DATE_SUB(CURDATE(), INTERVAL ${days} DAY)
    `;
    
    const results = await db.execute(query);
    return (results as any[])?.[0] || {
      totalImpressions: 0,
      totalClicks: 0,
      avgCTR: 0,
      activeDays: 0,
      totalUniqueUsers: 0,
      uniqueSearchTerms: 0,
    };
  } catch (error) {
    console.error("Error getting search performance summary:", error);
    return {
      totalImpressions: 0,
      totalClicks: 0,
      avgCTR: 0,
      activeDays: 0,
      totalUniqueUsers: 0,
      uniqueSearchTerms: 0,
    };
  }
}

/**
 * Get search terms for a specific video
 */
export async function getSearchTermsForVideo(
  creatorId: number,
  videoId: number,
  limit: number = 10
) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    const query = sql`
      SELECT 
        searchTerm,
        COUNT(CASE WHEN eventType = 'click' THEN 1 END) as clicks,
        COUNT(CASE WHEN eventType = 'impression' THEN 1 END) as impressions,
        COUNT(DISTINCT userId) as uniqueUsers
      FROM searchAnalytics
      WHERE creatorId = ${creatorId} AND videoId = ${videoId}
      GROUP BY searchTerm
      ORDER BY clicks DESC
      LIMIT ${limit}
    `;
    
    const results = await db.execute(query);
    return results as any[];
  } catch (error) {
    console.error("Error getting search terms for video:", error);
    return [];
  }
}

/**
 * Get comparison data for multiple search terms
 */
export async function compareSearchTerms(
  creatorId: number,
  searchTerms: string[]
) {
  const db = await getDb();
  if (!db) return [];
  
  try {
    // Build IN clause with quoted terms
    const quotedTerms = searchTerms.map(t => `'${t.replace(/'/g, "''")}'
`).join(', ');
    
    const query = sql`
      SELECT 
        searchTerm,
        totalClicks,
        totalImpressions,
        ctr,
        avgPosition,
        uniqueUsers
      FROM searchTermMetrics
      WHERE creatorId = ${creatorId} AND searchTerm IN (${sql.raw(quotedTerms)})
      ORDER BY totalClicks DESC
    `;
    
    const results = await db.execute(query);
    return results as any[];
  } catch (error) {
    console.error("Error comparing search terms:", error);
    return [];
  }
}

/**
 * Aggregate raw search analytics into metrics (called by background job)
 */
export async function aggregateSearchMetrics(creatorId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Analytics] Cannot aggregate metrics: database not available");
    return;
  }
  
  try {
    // Aggregate to searchTermMetrics
    const query1 = sql`
      INSERT INTO searchTermMetrics 
      (creatorId, searchTerm, totalImpressions, totalClicks, ctr, avgPosition, uniqueUsers, topVideoId)
      SELECT 
        ${creatorId},
        searchTerm,
        COUNT(CASE WHEN eventType = 'impression' THEN 1 END) as totalImpressions,
        COUNT(CASE WHEN eventType = 'click' THEN 1 END) as totalClicks,
        ROUND(
          COUNT(CASE WHEN eventType = 'click' THEN 1 END) * 100.0 / 
          NULLIF(COUNT(CASE WHEN eventType = 'impression' THEN 1 END), 0),
          2
        ) as ctr,
        ROUND(AVG(CASE WHEN eventType = 'impression' THEN position ELSE NULL END), 2) as avgPosition,
        COUNT(DISTINCT userId) as uniqueUsers,
        (SELECT videoId FROM searchAnalytics sa2 
         WHERE sa2.creatorId = ${creatorId} 
         AND sa2.searchTerm = sa.searchTerm
         AND sa2.eventType = 'click'
         GROUP BY videoId
         ORDER BY COUNT(*) DESC
         LIMIT 1) as topVideoId
      FROM searchAnalytics sa
      WHERE creatorId = ${creatorId}
      GROUP BY searchTerm
      ON DUPLICATE KEY UPDATE
        totalImpressions = VALUES(totalImpressions),
        totalClicks = VALUES(totalClicks),
        ctr = VALUES(ctr),
        avgPosition = VALUES(avgPosition),
        uniqueUsers = VALUES(uniqueUsers),
        topVideoId = VALUES(topVideoId),
        lastUpdated = NOW()
    `;
    await db.execute(query1);
    
    // Aggregate to searchTermTrends (daily)
    const query2 = sql`
      INSERT INTO searchTermTrends 
      (creatorId, searchTerm, date, impressions, clicks, ctr, uniqueUsers)
      SELECT 
        ${creatorId},
        searchTerm,
        DATE(timestamp) as date,
        COUNT(CASE WHEN eventType = 'impression' THEN 1 END) as impressions,
        COUNT(CASE WHEN eventType = 'click' THEN 1 END) as clicks,
        ROUND(
          COUNT(CASE WHEN eventType = 'click' THEN 1 END) * 100.0 / 
          NULLIF(COUNT(CASE WHEN eventType = 'impression' THEN 1 END), 0),
          2
        ) as ctr,
        COUNT(DISTINCT userId) as uniqueUsers
      FROM searchAnalytics
      WHERE creatorId = ${creatorId}
      GROUP BY searchTerm, DATE(timestamp)
      ON DUPLICATE KEY UPDATE
        impressions = VALUES(impressions),
        clicks = VALUES(clicks),
        ctr = VALUES(ctr),
        uniqueUsers = VALUES(uniqueUsers)
    `;
    await db.execute(query2);
    
    // Aggregate to searchPerformanceDaily
    const query3 = sql`
      INSERT INTO searchPerformanceDaily 
      (creatorId, date, totalImpressions, totalClicks, ctr, uniqueSearchTerms, uniqueUsers, topSearchTerm)
      SELECT 
        ${creatorId},
        DATE(timestamp) as date,
        COUNT(CASE WHEN eventType = 'impression' THEN 1 END) as totalImpressions,
        COUNT(CASE WHEN eventType = 'click' THEN 1 END) as totalClicks,
        ROUND(
          COUNT(CASE WHEN eventType = 'click' THEN 1 END) * 100.0 / 
          NULLIF(COUNT(CASE WHEN eventType = 'impression' THEN 1 END), 0),
          2
        ) as ctr,
        COUNT(DISTINCT searchTerm) as uniqueSearchTerms,
        COUNT(DISTINCT userId) as uniqueUsers,
        (SELECT searchTerm FROM searchAnalytics sa2
         WHERE sa2.creatorId = ${creatorId}
         AND DATE(sa2.timestamp) = DATE(sa.timestamp)
         AND sa2.eventType = 'click'
         GROUP BY searchTerm
         ORDER BY COUNT(*) DESC
         LIMIT 1) as topSearchTerm
      FROM searchAnalytics sa
      WHERE creatorId = ${creatorId}
      GROUP BY DATE(timestamp)
      ON DUPLICATE KEY UPDATE
        totalImpressions = VALUES(totalImpressions),
        totalClicks = VALUES(totalClicks),
        ctr = VALUES(ctr),
        uniqueSearchTerms = VALUES(uniqueSearchTerms),
        uniqueUsers = VALUES(uniqueUsers),
        topSearchTerm = VALUES(topSearchTerm)
    `;
    await db.execute(query3);
  } catch (error) {
    console.error("Error aggregating search metrics:", error);
  }
}
