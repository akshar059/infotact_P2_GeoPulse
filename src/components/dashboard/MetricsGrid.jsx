import React from 'react';

const MetricsGrid = ({ metrics = null, compact = false }) => {
  const overlapRate =
    metrics && Number.isFinite(Number(metrics.visitorOverlapRate))
      ? `${metrics.visitorOverlapRate}%`
      : '--%';

  const sharedVisitors =
    metrics && Number.isFinite(Number(metrics.sharedVisitors))
      ? Number(metrics.sharedVisitors).toLocaleString()
      : '--';

  const activeCatchments =
    metrics && Number.isFinite(Number(metrics.activeCatchments))
      ? `${metrics.activeCatchments} Stores`
      : '--';

  const topPairTrend = metrics?.highestOverlapPair
    ? `${metrics.highestOverlapPair.label} (${metrics.highestOverlapPair.overlapPct}% overlap)`
    : `${metrics?.radiusMeters || 500}m radius configured`;

  const cards = [
    {
      id: 'overlap-rate',
      title: 'Shared Visitor Overlap',
      value: overlapRate,
      trend: `${sharedVisitors} cross-store visitors`,
    },
    {
      id: 'shared-visitors',
      title: 'Cannibalized Flow Volume',
      value: sharedVisitors,
      trend: `Across ${metrics?.overlappingPairsCount ?? 0} store pairs`,
    },
    {
      id: 'active-catchments',
      title: 'Active Store Catchments',
      value: activeCatchments,
      trend: `${metrics?.radiusMeters || 500}m radius active`,
    },
    {
      id: 'top-overlap-pair',
      title: 'Peak Overlap Pair',
      value: metrics?.highestOverlapPair
        ? `${metrics.highestOverlapPair.overlapPct}%`
        : '--%',
      trend: topPairTrend,
    },
  ];

  return (
    <div
      className="metrics-grid-container"
      style={{
        display: 'grid',
        gridTemplateColumns: compact
          ? 'repeat(4, minmax(150px, 1fr))'
          : 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: compact ? '8px' : '16px',
        padding: compact ? '0' : '16px',
      }}
    >
      {cards.map((metric) => (
        <div
          key={metric.id}
          className="metric-card"
          style={{
            padding: compact ? '10px 12px' : '16px',
            borderRadius: '8px',
            border: '1px solid rgba(148, 163, 184, 0.25)',
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            color: '#f8fafc',
          }}
        >
          <h4
            style={{
              margin: '0 0 4px 0',
              fontSize: compact ? '11px' : '14px',
              color: '#94a3b8',
              fontWeight: 600,
            }}
          >
            {metric.title}
          </h4>
          <p
            style={{
              margin: '0 0 2px 0',
              fontSize: compact ? '18px' : '24px',
              fontWeight: 'bold',
              color: '#f8fafc',
            }}
          >
            {metric.value}
          </p>
          <span
            style={{
              fontSize: compact ? '10px' : '12px',
              color: '#cbd5e1',
              display: 'block',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {metric.trend}
          </span>
        </div>
      ))}
    </div>
  );
};

export default MetricsGrid;