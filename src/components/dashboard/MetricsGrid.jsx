import React from 'react';

const KEPLER_FONT_FAMILY =
  "'ff-clan-pro', 'Helvetica Neue', Helvetica, 'Segoe UI', sans-serif";

const GRID_STYLE = (compact) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(175px, 1fr))',
  gap: compact ? '10px' : '14px',
  width: '100%',
  fontFamily: KEPLER_FONT_FAMILY,
});

const CARD_STYLE = (compact) => ({
  backgroundColor: 'rgba(24, 29, 43, 0.92)',
  border: '1px solid rgba(106, 116, 133, 0.35)',
  borderRadius: '4px',
  padding: compact ? '11px 14px' : '14px 16px',
  color: '#f0f7ff',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  gap: compact ? '6px' : '8px',
  minWidth: 0,
  boxSizing: 'border-box',
  boxShadow: '0 6px 18px rgba(0, 0, 0, 0.35)',
});

const LABEL_STYLE = (compact) => ({
  fontSize: compact ? '10.5px' : '11.5px',
  fontWeight: 500,
  letterSpacing: '0.02em',
  color: '#a0a7b4',
  lineHeight: 1.3,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

const VALUE_STYLE = (compact) => ({
  fontSize: compact ? '18px' : '22px',
  fontWeight: 600,
  letterSpacing: '-0.01em',
  color: '#ffffff',
  lineHeight: 1.2,
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

const SUBTEXT_STYLE = (compact) => ({
  fontSize: compact ? '10px' : '11px',
  fontWeight: 400,
  letterSpacing: '0.01em',
  color: '#8d96a5',
  lineHeight: 1.35,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

const MetricsGrid = ({ metrics, compact = false }) => {
  const safeMetrics = metrics || {
    visitorOverlapRate: 0,
    sharedVisitors: 0,
    overlappingPairsCount: 0,
    activeCatchments: 0,
    radiusMeters: 500,
    highestOverlapPair: null,
  };

  const overlapRateText = `${Number(safeMetrics.visitorOverlapRate || 0).toFixed(1)}%`;
  const sharedVisitorsText = `${Number(
    safeMetrics.sharedVisitors || 0
  ).toLocaleString()} Cross-Store Visitors`;
  const pairsText = `Across ${Number(
    safeMetrics.overlappingPairsCount || 0
  )} Store Pairs`;
  const catchmentsText = `${Number(
    safeMetrics.activeCatchments || 0
  )} Stores`;
  const radiusText = `${Number(safeMetrics.radiusMeters || 500)}m Radius Active`;

  const topPair = safeMetrics.highestOverlapPair;
  const topPairValue = topPair ? `${topPair.overlapPct}%` : '—';
  const topPairSubtext = topPair
    ? `${topPair.label} (${topPair.distanceKm} km)`
    : 'No Overlapping Pair Data';

  const cards = [
    {
      key: 'overlap-rate',
      label: 'Shared Visitor Overlap',
      value: overlapRateText,
      subtext: sharedVisitorsText,
      title: `${overlapRateText} — ${sharedVisitorsText}`,
    },
    {
      key: 'shared-flow',
      label: 'Cannibalized Flow Volume',
      value: Number(safeMetrics.sharedVisitors || 0).toLocaleString(),
      subtext: pairsText,
      title: `${Number(safeMetrics.sharedVisitors || 0).toLocaleString()} — ${pairsText}`,
    },
    {
      key: 'active-catchments',
      label: 'Active Store Catchments',
      value: catchmentsText,
      subtext: radiusText,
      title: `${catchmentsText} — ${radiusText}`,
    },
    {
      key: 'peak-overlap-pair',
      label: 'Peak Overlap Pair',
      value: topPairValue,
      subtext: topPairSubtext,
      title: `${topPairValue} — ${topPairSubtext}`,
    },
  ];

  return (
    <section aria-label="Store Cannibalization KPIs" style={GRID_STYLE(compact)}>
      {cards.map((card) => (
        <div key={card.key} style={CARD_STYLE(compact)} title={card.title}>
          <div style={LABEL_STYLE(compact)}>{card.label}</div>
          <div style={VALUE_STYLE(compact)}>{card.value}</div>
          <div style={SUBTEXT_STYLE(compact)}>{card.subtext}</div>
        </div>
      ))}
    </section>
  );
};

export default MetricsGrid;