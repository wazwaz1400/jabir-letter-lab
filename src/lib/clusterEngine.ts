import type { Cluster, CipherWorkspaceRow } from '@/types/api';

interface Point {
  hotCold: number;
  wetDry: number;
  distance: number;
}

function euclideanDistance(p1: Point, p2: Point): number {
  const dhc = p1.hotCold - p2.hotCold;
  const dwd = p1.wetDry - p2.wetDry;
  const dd = p1.distance - p2.distance;
  return Math.sqrt(dhc * dhc + dwd * dwd + dd * dd * 0.1);
}

function extractPoint(row: CipherWorkspaceRow): Point | null {
  if (!row.result) return null;
  return {
    hotCold: row.result.nature.hot_cold.value,
    wetDry: row.result.nature.wet_dry.value,
    distance: row.result.balance_assessment.distance_from_ideal,
  };
}

function calculateCentroid(points: Point[]): Point {
  if (points.length === 0) {
    return { hotCold: 0, wetDry: 0, distance: 0 };
  }
  
  const sum = points.reduce(
    (acc, p) => ({
      hotCold: acc.hotCold + p.hotCold,
      wetDry: acc.wetDry + p.wetDry,
      distance: acc.distance + p.distance,
    }),
    { hotCold: 0, wetDry: 0, distance: 0 }
  );

  return {
    hotCold: sum.hotCold / points.length,
    wetDry: sum.wetDry / points.length,
    distance: sum.distance / points.length,
  };
}

function getDominantElement(rows: CipherWorkspaceRow[]): string {
  const elementCounts: Record<string, number> = {};
  rows.forEach(row => {
    if (row.result) {
      const element = row.result.dominant_element;
      elementCounts[element] = (elementCounts[element] || 0) + 1;
    }
  });
  
  const sorted = Object.entries(elementCounts).sort((a, b) => b[1] - a[1]);
  return sorted.length > 0 ? sorted[0][0] : 'Unknown';
}

export function clusterRows(
  rows: CipherWorkspaceRow[],
  maxClusters: number = 5,
  distanceThreshold: number = 3.0
): Cluster[] {
  const completeRows = rows.filter(row => row.status === 'complete' && row.result);
  
  if (completeRows.length === 0) {
    return [];
  }

  const clusters: Cluster[] = [];
  
  completeRows.forEach((row) => {
    const point = extractPoint(row);
    if (!point) return;

    let assignedCluster: Cluster | undefined;
    let minDistance = Infinity;

    for (const cluster of clusters) {
      const dist = euclideanDistance(point, cluster.centroid);
      if (dist < minDistance && dist < distanceThreshold) {
        minDistance = dist;
        assignedCluster = cluster;
      }
    }

    if (assignedCluster) {
      assignedCluster.members.push(row);
    } else if (clusters.length < maxClusters) {
      clusters.push({
        id: `cluster-${clusters.length + 1}`,
        centroid: point,
        members: [row],
        averageProfile: {
          dominantElement: row.result?.dominant_element || 'Unknown',
          hotCold: point.hotCold,
          wetDry: point.wetDry,
          distance: point.distance,
        },
      });
    } else if (clusters.length > 0) {
      clusters[0].members.push(row);
    }
  });

  clusters.forEach(cluster => {
    const points = cluster.members.map(extractPoint).filter((p): p is Point => p !== null);
    cluster.centroid = calculateCentroid(points);
    
    const avgPoint = cluster.centroid;
    cluster.averageProfile = {
      dominantElement: getDominantElement(cluster.members),
      hotCold: avgPoint.hotCold,
      wetDry: avgPoint.wetDry,
      distance: avgPoint.distance,
    };
  });

  return clusters;
}

export function generateClusterSummaryText(cluster: Cluster, index: number): {
  en: string;
  ar: string;
} {
  const profile = cluster.averageProfile;
  const count = cluster.members.length;
  
  let tendencyEn = '';
  let tendencyAr = '';

  const avgHC = profile.hotCold;
  const avgWD = profile.wetDry;

  if (avgHC > 1 && avgWD > 1) {
    tendencyEn = 'hot & moist';
    tendencyAr = 'حار ورطب';
  } else if (avgHC > 1 && avgWD < -1) {
    tendencyEn = 'hot & dry';
    tendencyAr = 'حار وجاف';
  } else if (avgHC < -1 && avgWD > 1) {
    tendencyEn = 'cold & moist';
    tendencyAr = 'بارد ورطب';
  } else if (avgHC < -1 && avgWD < -1) {
    tendencyEn = 'cold & dry';
    tendencyAr = 'بارد وجاف';
  } else if (avgHC > 1) {
    tendencyEn = 'hot';
    tendencyAr = 'حار';
  } else if (avgHC < -1) {
    tendencyEn = 'cold';
    tendencyAr = 'بارد';
  } else if (avgWD > 1) {
    tendencyEn = 'moist';
    tendencyAr = 'رطب';
  } else if (avgWD < -1) {
    tendencyEn = 'dry';
    tendencyAr = 'جاف';
  } else {
    tendencyEn = 'balanced';
    tendencyAr = 'متوازن';
  }

  const balanceEn = profile.distance < 2 ? 'close to balance' : 'far from balance';
  const balanceAr = profile.distance < 2 ? 'قريب من التوازن' : 'بعيد عن التوازن';

  const en = `Cluster ${index + 1}: ${count} name${count !== 1 ? 's' : ''}, mostly ${tendencyEn}, ${balanceEn}.`;
  const ar = `المجموعة ${index + 1}: ${count} اسم، غالبًا ${tendencyAr}، ${balanceAr}.`;

  return { en, ar };
}
