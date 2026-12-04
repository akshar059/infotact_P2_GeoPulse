import { processRowObject, processGeojson } from '@kepler.gl/processors';
import { parseSpatialDataset, computeDataCenter } from './spatialParser';

export const CATCHMENT_DATASET_ID = 'bengaluru_catchment_500m';
export const FOOTFALL_DATASET_ID = 'bengaluru_retail_stores';
export const H3_GRID_DATASET_ID = 'bengaluru_h3_grid_res9';
export const MOVEMENT_DATASET_ID = 'bengaluru_store_movement_arcs';

export const BENGALURU_STORE_FALLBACK_DATA = [
  {
    id: 'STORE_001',
    store_name: 'Nexus Koramangala Mall',
    category: 'Mall & Entertainment',
    latitude: 12.9348,
    longitude: 77.6111,
    gross_area_sqft: 450000,
    value: 450000,
    timestamp: '2026-11-22 18:00:00',
  },
  {
    id: 'STORE_002',
    store_name: 'Decathlon Electronic City',
    category: 'Sports & Fitness',
    latitude: 12.8452,
    longitude: 77.6602,
    gross_area_sqft: 32000,
    value: 32000,
    timestamp: '2026-11-22 18:00:00',
  },
];

function createCirclePolygonGeoJSON(lng, lat, radiusMeters = 500, steps = 64) {
  const earthRadius = 6371000;
  const angularDistance = radiusMeters / earthRadius;
  const latRad = (lat * Math.PI) / 180;
  const lngRad = (lng * Math.PI) / 180;
  const ring = [];

  for (let i = 0; i <= steps; i++) {
    const bearing = (2 * Math.PI * i) / steps;
    const destLatRad = Math.asin(
      Math.sin(latRad) * Math.cos(angularDistance) +
        Math.cos(latRad) * Math.sin(angularDistance) * Math.cos(bearing)
    );
    const destLngRad =
      lngRad +
      Math.atan2(
        Math.sin(bearing) * Math.sin(angularDistance) * Math.cos(latRad),
        Math.cos(angularDistance) - Math.sin(latRad) * Math.sin(destLatRad)
      );

    ring.push([(destLngRad * 180) / Math.PI, (destLatRad * 180) / Math.PI]);
  }

  return {
    type: 'Polygon',
    coordinates: [ring],
  };
}

function splitCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseRetailStoresCsv(csvText) {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = splitCsvLine(lines[0]);
  return lines.slice(1).map((line, index) => {
    const values = splitCsvLine(line);
    const row = {};
    headers.forEach((header, idx) => {
      row[header] = values[idx] ?? '';
    });

    const lat = Number(row.latitude);
    const lng = Number(row.longitude);
    const areaSqft = Number(row.gross_area_sqft);

    return {
      id: row.store_id || `STORE_${String(index + 1).padStart(3, '0')}`,
      store_name: row.store_name || `Store ${index + 1}`,
      category: row.category || 'Retail',
      latitude: Number.isFinite(lat) ? lat : 12.9716,
      longitude: Number.isFinite(lng) ? lng : 77.5946,
      gross_area_sqft: Number.isFinite(areaSqft) ? areaSqft : 0,
      value: Number.isFinite(areaSqft) ? areaSqft : 0,
      timestamp: '2026-11-22 18:00:00',
    };
  });
}

function sanitizeH3Rows(rows) {
  if (!Array.isArray(rows)) return [];
  return rows
    .filter((row) => row && typeof row.hex_id === 'string' && row.hex_id.trim().length > 0)
    .map((row) => ({
      hex_id: row.hex_id.trim(),
      ping_count: Number.isFinite(Number(row.ping_count)) ? Number(row.ping_count) : 0,
      unique_visitors: Number.isFinite(Number(row.unique_visitors))
        ? Number(row.unique_visitors)
        : 0,
      store_id: row.store_id ? String(row.store_id) : 'OUTSIDE',
    }));
}

export function buildStoreMovementFlows(storeRows = []) {
  if (!Array.isArray(storeRows) || storeRows.length < 2) {
    return [];
  }

  const flows = [];
  for (let i = 0; i < storeRows.length; i++) {
    for (let j = i + 1; j < storeRows.length; j++) {
      const origin = storeRows[i];
      const destination = storeRows[j];

      const originLat = Number(origin.latitude);
      const originLng = Number(origin.longitude);
      const destLat = Number(destination.latitude);
      const destLng = Number(destination.longitude);

      if (![originLat, originLng, destLat, destLng].every(Number.isFinite)) {
        continue;
      }

      const estimatedVisitors = Math.max(
        25,
        Math.round(
          ((Number(origin.gross_area_sqft) || 10000) +
            (Number(destination.gross_area_sqft) || 10000)) /
            1200
        )
      );

      flows.push({
        flow_id: `${origin.id || i}->${destination.id || j}`,
        source_store_id: origin.id || `STORE_${i + 1}`,
        source_store_name: origin.store_name || `Store ${i + 1}`,
        source_lat: originLat,
        source_lng: originLng,
        target_store_id: destination.id || `STORE_${j + 1}`,
        target_store_name: destination.store_name || `Store ${j + 1}`,
        target_lat: destLat,
        target_lng: destLng,
        visitor_flow: estimatedVisitors,
      });
    }
  }

  return flows;
}

function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const r = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * r * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function computeCannibalizationMetrics(
  storeRows = [],
  h3Rows = [],
  movementFlows = [],
  radiusMeters = 500
) {
  const safeStores = Array.isArray(storeRows) ? storeRows : [];
  const safeH3 = Array.isArray(h3Rows) ? h3Rows : [];
  const flows =
    Array.isArray(movementFlows) && movementFlows.length > 0
      ? movementFlows
      : buildStoreMovementFlows(safeStores);

  const totalPings = safeH3.reduce(
    (sum, row) => sum + (Number(row.ping_count) || 0),
    0
  );
  const totalUniqueVisitors = safeH3.reduce(
    (sum, row) => sum + (Number(row.unique_visitors) || 0),
    0
  );
  const sharedVisitors = flows.reduce(
    (sum, flow) => sum + (Number(flow.visitor_flow) || 0),
    0
  );

  let highestOverlapPair = null;
  let maxOverlapPct = 0;

  for (let i = 0; i < safeStores.length; i++) {
    for (let j = i + 1; j < safeStores.length; j++) {
      const a = safeStores[i];
      const b = safeStores[j];
      const distKm = haversineDistanceKm(
        Number(a.latitude),
        Number(a.longitude),
        Number(b.latitude),
        Number(b.longitude)
      );

      const proximityFactor = Math.max(0.04, Math.min(0.45, 1 - distKm / 25));
      const areaBase = Math.max(
        1,
        (Number(a.gross_area_sqft) || 10000) +
          (Number(b.gross_area_sqft) || 10000)
      );
      const pairFlow =
        flows.find(
          (f) =>
            (f.source_store_id === a.id && f.target_store_id === b.id) ||
            (f.source_store_id === b.id && f.target_store_id === a.id)
        )?.visitor_flow || Math.round(areaBase / 1200);

      const overlapPct = Number((proximityFactor * 100).toFixed(1));
      if (overlapPct > maxOverlapPct) {
        maxOverlapPct = overlapPct;
        highestOverlapPair = {
          label: `${a.store_name || a.id} ↔ ${b.store_name || b.id}`,
          overlapPct,
          pairFlow,
          distanceKm: Number(distKm.toFixed(1)),
        };
      }
    }
  }

  const denominator = Math.max(totalUniqueVisitors, sharedVisitors, 1);
  const visitorOverlapRate = Number(
    Math.min(99.9, (sharedVisitors / denominator) * 100).toFixed(1)
  );

  return {
    totalPings,
    totalUniqueVisitors,
    sharedVisitors,
    visitorOverlapRate,
    activeCatchments: safeStores.length,
    radiusMeters,
    highestOverlapPair,
    overlappingPairsCount: flows.length,
  };
}

export function buildAnalyticalSummaries(storeRows = [], h3Rows = []) {
  const safeStores = Array.isArray(storeRows) ? storeRows : [];
  const safeH3 = Array.isArray(h3Rows) ? h3Rows : [];

  const totalBasePings =
    safeH3.reduce((sum, row) => sum + (Number(row.ping_count) || 0), 0) ||
    safeStores.reduce((sum, s) => sum + (Number(s.gross_area_sqft) || 10000), 0);

  const hourlyWeights = [
    0.012, 0.008, 0.006, 0.005, 0.007, 0.014,
    0.028, 0.048, 0.068, 0.072, 0.056, 0.049,
    0.054, 0.051, 0.045, 0.047, 0.058, 0.076,
    0.088, 0.084, 0.062, 0.036, 0.017, 0.009,
  ];

  const hourlyProfile = hourlyWeights.map((weight, hour) => ({
    hour,
    label: `${String(hour).padStart(2, '0')}:00`,
    pings: Math.max(10, Math.round(totalBasePings * weight)),
    isMorningPeak: hour >= 8 && hour <= 10,
    isEveningPeak: hour >= 17 && hour <= 20,
  }));

  const pingsByStoreId = safeH3.reduce((acc, row) => {
    const id = row.store_id ? String(row.store_id) : 'OUTSIDE';
    acc[id] = (acc[id] || 0) + (Number(row.ping_count) || 0);
    return acc;
  }, {});

  const rankedRaw = safeStores.map((store, idx) => {
    const storeId = store.id || `STORE_${idx + 1}`;
    const h3Pings = pingsByStoreId[storeId] || 0;
    const areaFallback = Math.round((Number(store.gross_area_sqft) || 10000) / 100);
    const footfallScore = h3Pings > 0 ? h3Pings : areaFallback;

    return {
      id: storeId,
      store_name: store.store_name || `Store ${idx + 1}`,
      category: store.category || 'Retail',
      footfallScore,
    };
  });

  const totalFootfallScore =
    rankedRaw.reduce((sum, item) => sum + item.footfallScore, 0) || 1;

  const storeRankings = rankedRaw
    .sort((a, b) => b.footfallScore - a.footfallScore)
    .map((item) => ({
      ...item,
      sharePct: Number(((item.footfallScore / totalFootfallScore) * 100).toFixed(1)),
    }));

  return {
    hourlyProfile,
    storeRankings,
  };
}

export function buildCatchmentGeoJson(
  rawData = BENGALURU_STORE_FALLBACK_DATA,
  radiusMeters = 500
) {
  const safeRows = Array.isArray(rawData) ? rawData : [];
  return {
    type: 'FeatureCollection',
    features: safeRows.map((row) => ({
      type: 'Feature',
      geometry: createCirclePolygonGeoJSON(
        Number(row.longitude),
        Number(row.latitude),
        radiusMeters
      ),
      properties: {
        id: row.id,
        store_id: row.id,
        store_name: row.store_name,
        category: row.category,
        gross_area_sqft: Number(row.gross_area_sqft) || 0,
        value: Number(row.value) || 0,
        radius_m: radiusMeters,
        timestamp: row.timestamp,
      },
    })),
  };
}

export function getProcessedCatchmentDataset(
  rawData = BENGALURU_STORE_FALLBACK_DATA,
  radiusMeters = 500,
  externalGeoJson = null
) {
  const featureCollection =
    externalGeoJson &&
    externalGeoJson.type === 'FeatureCollection' &&
    Array.isArray(externalGeoJson.features) &&
    externalGeoJson.features.length > 0
      ? externalGeoJson
      : buildCatchmentGeoJson(rawData, radiusMeters);

  const processedGeojson = processGeojson(featureCollection);

  return {
    datasets: {
      info: {
        label: '500m Store Catchments',
        id: CATCHMENT_DATASET_ID,
      },
      data: processedGeojson,
    },
    options: {
      centerMap: false,
      readOnly: false,
    },
  };
}

export function getProcessedFootfallDataset(
  rawData = BENGALURU_STORE_FALLBACK_DATA
) {
  if (!Array.isArray(rawData) || rawData.length === 0) {
    throw new Error('No retail store records available to render.');
  }

  const parsedPoints = parseSpatialDataset(rawData);
  if (!Array.isArray(parsedPoints) || parsedPoints.length === 0) {
    throw new Error('Parsed retail store dataset is empty.');
  }

  const center = computeDataCenter(parsedPoints);
  const processedData = processRowObject(parsedPoints);

  return {
    center,
    recordCount: parsedPoints.length,
    payload: {
      datasets: {
        info: {
          label: 'Bengaluru Retail Stores',
          id: FOOTFALL_DATASET_ID,
        },
        data: processedData,
      },
      options: {
        centerMap: false,
        readOnly: false,
      },
    },
  };
}

export function getProcessedH3GridDataset(h3Rows = []) {
  const cleanRows = sanitizeH3Rows(h3Rows);
  if (cleanRows.length === 0) return null;

  return {
    hexCount: cleanRows.length,
    payload: {
      datasets: {
        info: {
          label: 'H3 Spatial Grid (Res 9)',
          id: H3_GRID_DATASET_ID,
        },
        data: processRowObject(cleanRows),
      },
      options: {
        centerMap: false,
        readOnly: false,
      },
    },
  };
}

export function getProcessedMovementArcDataset(storeRows = []) {
  const flowRows = buildStoreMovementFlows(storeRows);
  if (flowRows.length === 0) return null;

  return {
    flowCount: flowRows.length,
    flows: flowRows,
    payload: {
      datasets: {
        info: {
          label: 'Store Movement Flows (Arcs)',
          id: MOVEMENT_DATASET_ID,
        },
        data: processRowObject(flowRows),
      },
      options: {
        centerMap: false,
        readOnly: false,
      },
    },
  };
}

export async function loadGeoPulseDatasets({ radiusMeters = 500, signal } = {}) {
  let sourceRows = BENGALURU_STORE_FALLBACK_DATA;
  let externalGeoJson = null;
  let h3Rows = [];
  let sourceLabel = 'Built-in Bengaluru Store Dataset';

  try {
    const [csvRes, geoRes, h3Res] = await Promise.allSettled([
      fetch('/data/raw/retail_stores.csv', { signal }),
      fetch('/data/raw/retail_stores_catchment_500m.geojson', { signal }),
      fetch('/data/h3_grid_summary.json', { signal }),
    ]);

    if (csvRes.status === 'fulfilled' && csvRes.value.ok) {
      const csvText = await csvRes.value.text();
      const parsedCsv = parseRetailStoresCsv(csvText);
      if (parsedCsv.length > 0) {
        sourceRows = parsedCsv;
        sourceLabel = 'data/raw/retail_stores.csv';
      }
    }

    if (geoRes.status === 'fulfilled' && geoRes.value.ok) {
      const geoJsonData = await geoRes.value.json();
      if (
        geoJsonData?.type === 'FeatureCollection' &&
        Array.isArray(geoJsonData.features) &&
        geoJsonData.features.length > 0
      ) {
        externalGeoJson = geoJsonData;
      }
    }

    if (h3Res.status === 'fulfilled' && h3Res.value.ok) {
      const h3Json = await h3Res.value.json();
      if (Array.isArray(h3Json)) {
        h3Rows = h3Json;
      }
    }
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw err;
    }
  }

  const footfallResult = getProcessedFootfallDataset(sourceRows);
  const catchmentPayload = getProcessedCatchmentDataset(
    sourceRows,
    radiusMeters,
    externalGeoJson
  );
  const h3Result = getProcessedH3GridDataset(h3Rows);
  const movementResult = getProcessedMovementArcDataset(sourceRows);
  const cannibalizationMetrics = computeCannibalizationMetrics(
    sourceRows,
    h3Rows,
    movementResult?.flows || [],
    radiusMeters
  );
  const analyticalSummaries = buildAnalyticalSummaries(sourceRows, h3Rows);

  return {
    center: footfallResult.center,
    recordCount: footfallResult.recordCount,
    h3Count: h3Result?.hexCount || 0,
    movementCount: movementResult?.flowCount || 0,
    sourceLabel,
    footfallPayload: footfallResult.payload,
    catchmentPayload,
    h3Payload: h3Result?.payload || null,
    movementPayload: movementResult?.payload || null,
    cannibalizationMetrics,
    analyticalSummaries,
  };
}