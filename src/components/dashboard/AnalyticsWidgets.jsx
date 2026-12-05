import React, { useMemo } from 'react';

const KEPLER_FONT_FAMILY =
  "'ff-clan-pro', 'Helvetica Neue', Helvetica, 'Segoe UI', sans-serif";

const CONTAINER_STYLE = {
  width: '360px',
  maxHeight: 'calc(100vh - 245px)',
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  padding: '12px',
  borderRadius: '4px',
  border: '1px solid rgba(106, 116, 133, 0.35)',
  backgroundColor: 'rgba(24, 29, 43, 0.92)',
  color: '#f0f7ff',
  fontFamily: KEPLER_FONT_FAMILY,
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
};

const SECTION_CARD_STYLE = {
  padding: '10px 12px',
  borderRadius: '4px',
  border: '1px solid rgba(106, 116, 133, 0.25)',
  backgroundColor: 'rgba(36, 43, 61, 0.72)',
};

const HEADER_ROW_STYLE = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '8px',
};

const AnalyticsWidgets = ({
  hourlyProfile = [],
  storeRankings = [],
  selectedHour = null,
}) => {
  const maxHourlyPings = useMemo(() => {
    if (!Array.isArray(hourlyProfile) || hourlyProfile.length === 0) return 1;
    return Math.max(
      1,
      ...hourlyProfile.map((item) => Number(item.pings) || 0)
    );
  }, [hourlyProfile]);

  const peakHourEntry = useMemo(() => {
    if (!Array.isArray(hourlyProfile) || hourlyProfile.length === 0) return null;
    return hourlyProfile.reduce(
      (best, curr) =>
        (Number(curr.pings) || 0) > (Number(best?.pings) || -1) ? curr : best,
      null
    );
  }, [hourlyProfile]);

  return (
    <aside aria-label="GeoPulse Analytical Widgets" style={CONTAINER_STYLE}>
      {/* Widget 1: Peak Hours Bar Chart */}
      <section style={SECTION_CARD_STYLE}>
        <div style={HEADER_ROW_STYLE}>
          <h4
            style={{
              margin: 0,
              fontSize: '12px',
              fontWeight: 600,
              letterSpacing: '0.02em',
              color: '#f0f7ff',
            }}
          >
            Peak Hours Footfall Profile
          </h4>
          {peakHourEntry && (
            <span
              style={{
                fontSize: '10px',
                fontWeight: 600,
                padding: '2px 7px',
                borderRadius: '3px',
                backgroundColor: 'rgba(245, 158, 11, 0.2)',
                color: '#fbbf24',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              Peak: {peakHourEntry.label}
            </span>
          )}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(24, minmax(0, 1fr))',
            alignItems: 'end',
            gap: '3px',
            height: '84px',
            paddingTop: '8px',
          }}
        >
          {hourlyProfile.map((slot) => {
            const pings = Number(slot.pings) || 0;
            const heightPct = Math.max(
              8,
              Math.round((pings / maxHourlyPings) * 100)
            );
            const isSelected = selectedHour === slot.hour;
            const isPeakWindow = slot.isMorningPeak || slot.isEveningPeak;

            let barColor = '#38bdf8';
            if (isSelected) barColor = '#22c55e';
            else if (isPeakWindow) barColor = '#f59e0b';

            return (
              <div
                key={slot.hour}
                title={`${slot.label} — ${pings.toLocaleString()} Pings${
                  slot.isMorningPeak
                    ? ' (Morning Peak)'
                    : slot.isEveningPeak
                    ? ' (Evening Peak)'
                    : ''
                }`}
                style={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: `${heightPct}%`,
                    backgroundColor: barColor,
                    borderRadius: '2px 2px 0 0',
                    transition: 'height 0.2s ease',
                  }}
                />
              </div>
            );
          })}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '6px',
            fontSize: '9.5px',
            color: '#a0a7b4',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <span>00:00</span>
          <span>08:00 (AM Peak)</span>
          <span>18:00 (PM Peak)</span>
          <span>23:00</span>
        </div>
      </section>

      {/* Widget 2: Store Footfall Ranking Table */}
      <section style={SECTION_CARD_STYLE}>
        <div style={HEADER_ROW_STYLE}>
          <h4
            style={{
              margin: 0,
              fontSize: '12px',
              fontWeight: 600,
              letterSpacing: '0.02em',
              color: '#f0f7ff',
            }}
          >
            Store Footfall Ranking
          </h4>
          <span style={{ fontSize: '10px', color: '#a0a7b4' }}>
            Top {storeRankings.length} Stores
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '11px',
              textAlign: 'left',
            }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: '1px solid rgba(106, 116, 133, 0.3)',
                  color: '#a0a7b4',
                }}
              >
                <th style={{ padding: '4px 4px', fontWeight: 600 }}>#</th>
                <th style={{ padding: '4px 6px', fontWeight: 600 }}>Store</th>
                <th
                  style={{
                    padding: '4px 6px',
                    fontWeight: 600,
                    textAlign: 'right',
                  }}
                >
                  Footfall
                </th>
                <th
                  style={{
                    padding: '4px 4px',
                    fontWeight: 600,
                    textAlign: 'right',
                  }}
                >
                  Share
                </th>
              </tr>
            </thead>
            <tbody>
              {storeRankings.map((store, idx) => (
                <tr
                  key={store.id || idx}
                  style={{
                    borderBottom: '1px solid rgba(106, 116, 133, 0.16)',
                  }}
                >
                  <td
                    style={{
                      padding: '5px 4px',
                      color: '#a0a7b4',
                      fontWeight: 600,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {idx + 1}
                  </td>
                  <td
                    style={{
                      padding: '5px 6px',
                      maxWidth: '175px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      color: '#f0f7ff',
                    }}
                    title={`${store.store_name} (${store.category})`}
                  >
                    {store.store_name}
                  </td>
                  <td
                    style={{
                      padding: '5px 6px',
                      textAlign: 'right',
                      fontVariantNumeric: 'tabular-nums',
                      color: '#d3d8e0',
                    }}
                  >
                    {Number(store.footfallScore || 0).toLocaleString()}
                  </td>
                  <td
                    style={{
                      padding: '5px 4px',
                      textAlign: 'right',
                      fontVariantNumeric: 'tabular-nums',
                      color: '#38bdf8',
                      fontWeight: 600,
                    }}
                  >
                    {store.sharePct}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </aside>
  );
};

export default AnalyticsWidgets;