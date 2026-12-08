import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import KeplerGl from '@kepler.gl/components';
import { useDispatch, useSelector } from 'react-redux';
import {
  addDataToMap,
  setFilter,
  updateMap,
  mapStyleChange,
  layerVisConfigChange,
} from '@kepler.gl/actions';
import {
  loadGeoPulseDatasets,
  FOOTFALL_DATASET_ID,
  CATCHMENT_DATASET_ID,
  H3_GRID_DATASET_ID,
  MOVEMENT_DATASET_ID,
} from '../../utils/spatialDataLoader';
import { createGeoPulseMapConfig } from '../../utils/mapConfig';
import HourlyTimelineControl from './HourlyTimelineControl';
import MetricsGrid from '../dashboard/MetricsGrid';
import AnalyticsWidgets from '../dashboard/AnalyticsWidgets';

const CUSTOM_MAP_STYLES = [
  {
    id: 'midnight_commander',
    label: 'Midnight Commander (Teal)',
    url: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
    icon: 'https://carto.com/help/images/building-maps/basemaps/dark_labels.png',
  },
  {
    id: 'carto_dark',
    label: 'Carto Dark Matter',
    url: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
    icon: 'https://carto.com/help/images/building-maps/basemaps/dark_labels.png',
  },
  {
    id: 'carto_voyager',
    label: 'Carto Voyager (OSM)',
    url: 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json',
    icon: 'https://carto.com/help/images/building-maps/basemaps/voyager_labels.png',
  },
];

const MAP_STYLES_BY_ID = CUSTOM_MAP_STYLES.reduce((acc, style) => {
  acc[style.id] = style;
  return acc;
}, {});

const KEPLER_FONT_FAMILY =
  "'ff-clan-pro', 'Helvetica Neue', Helvetica, 'Segoe UI', sans-serif";

const VIEWER_CONTAINER_STYLE = {
  width: '100vw',
  height: '100vh',
  margin: 0,
  padding: 0,
  overflow: 'hidden',
  position: 'relative',
  top: 0,
  left: 0,
  backgroundColor: '#05141c',
};

const MAP_CANVAS_WRAPPER_STYLE = (isNight) => ({
  width: '100%',
  height: '100%',
  filter: isNight
    ? 'contrast(1.25) brightness(0.88) saturate(1.15)'
    : 'none',
  transition: 'filter 0.3s ease-in-out',
});

const OVERLAY_STYLE = {
  position: 'absolute',
  inset: 0,
  zIndex: 20,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'rgba(15, 23, 42, 0.78)',
  color: '#f8fafc',
  gap: '12px',
  padding: '24px',
  textAlign: 'center',
  fontFamily: KEPLER_FONT_FAMILY,
};

const RETRY_BUTTON_STYLE = {
  padding: '8px 16px',
  borderRadius: '4px',
  border: 'none',
  backgroundColor: '#2563eb',
  color: '#ffffff',
  cursor: 'pointer',
  fontWeight: 600,
  fontFamily: KEPLER_FONT_FAMILY,
};

const STATUS_BADGE_STYLE = {
  position: 'absolute',
  bottom: '12px',
  left: '455px',
  zIndex: 10,
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  backgroundColor: 'rgba(24, 29, 43, 0.92)',
  color: '#d3d8e0',
  padding: '8px 16px',
  borderRadius: '4px',
  border: '1px solid rgba(106, 116, 133, 0.35)',
  fontSize: '10px',
  fontFamily: KEPLER_FONT_FAMILY,
  fontVariantNumeric: 'tabular-nums',
  letterSpacing: '0.02em',
  pointerEvents: 'none',
};

const QUICK_CONTROLS_STYLE = {
  position: 'absolute',
  bottom: '12px',
  right: '12px',
  zIndex: 10,
  display: 'flex',
  gap: '6px',
  backgroundColor: 'rgba(24, 29, 43, 0.92)',
  padding: '6px',
  borderRadius: '4px',
  border: '1px solid rgba(106, 116, 133, 0.35)',
  fontFamily: KEPLER_FONT_FAMILY,
};

const TIMELINE_WRAPPER_STYLE = {
  position: 'absolute',
  bottom: '56px',
  right: '12px',
  zIndex: 10,
  backgroundColor: 'rgba(24, 29, 43, 0.92)',
  color: '#f0f7ff',
  padding: '10px 14px',
  borderRadius: '4px',
  border: '1px solid rgba(106, 116, 133, 0.35)',
  fontSize: '12px',
  fontFamily: KEPLER_FONT_FAMILY,
};

const KPI_STRIP_STYLE = {
  position: 'absolute',
  top: '12px',
  right: '12px',
  zIndex: 10,
  maxWidth: 'calc(100vw - 360px)',
};

const ANALYTICS_PANEL_STYLE = {
  position: 'absolute',
  top: '112px',
  right: '12px',
  zIndex: 10,
};

const getControlButtonStyle = (active) => ({
  padding: '5px 10px',
  borderRadius: '4px',
  border: '1px solid rgba(106, 116, 133, 0.4)',
  backgroundColor: active ? '#2563eb' : 'rgba(36, 43, 61, 0.95)',
  color: '#f0f7ff',
  fontSize: '11.5px',
  fontWeight: 600,
  fontFamily: KEPLER_FONT_FAMILY,
  letterSpacing: '0.02em',
  cursor: 'pointer',
});

const SpatialMapViewer = () => {
  const dispatch = useDispatch();
  const layers = useSelector(
    (state) => state.keplerGl?.map?.visState?.layers || []
  );
  const controllerRef = useRef(null);
  const is3DModeRef = useRef(true);
  const isNightModeRef = useRef(true);
  const mountedRef = useRef(true);
  const defaultCenterRef = useRef({
    latitude: 12.9279,
    longitude: 77.6271,
    zoom: 11,
  });

  const [dimensions, setDimensions] = useState(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));
  const [status, setStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [is3DMode, setIs3DMode] = useState(true);
  const [isNightMode, setIsNightMode] = useState(true);
  const [h3Visible, setH3Visible] = useState(true);
  const [isH3Extruded, setIsH3Extruded] = useState(true);
  const [kpiVisible, setKpiVisible] = useState(true);
  const [chartsVisible, setChartsVisible] = useState(true);
  const [cannibalizationMetrics, setCannibalizationMetrics] = useState(null);
  const [analyticalSummaries, setAnalyticalSummaries] = useState({
    hourlyProfile: [],
    storeRankings: [],
  });
  const [timeState, setTimeState] = useState({
    preset: 'all',
    hour: null,
    window: null,
  });
  const [metaInfo, setMetaInfo] = useState({
    recordCount: 0,
    h3Count: 0,
    movementCount: 0,
    sourceLabel: '',
    loadTimeMs: 0,
  });

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    is3DModeRef.current = is3DMode;
  }, [is3DMode]);

  useEffect(() => {
    isNightModeRef.current = isNightMode;
  }, [isNightMode]);

  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const executeLoad = useCallback(async () => {
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
    const controller = new AbortController();
    controllerRef.current = controller;
    const { signal } = controller;

    setStatus('loading');
    setErrorMessage('');
    const startPerf = performance.now();

    try {
      const result = await loadGeoPulseDatasets({
        radiusMeters: 500,
        signal,
      });

      if (signal.aborted || !mountedRef.current) return;

      if (!result || result.recordCount === 0) {
        setCannibalizationMetrics(null);
        setAnalyticalSummaries({ hourlyProfile: [], storeRankings: [] });
        setMetaInfo({
          recordCount: 0,
          h3Count: 0,
          movementCount: 0,
          sourceLabel: result?.sourceLabel || '',
          loadTimeMs: Math.round(performance.now() - startPerf),
        });
        setStatus('empty');
        return;
      }

      const {
        center,
        recordCount,
        h3Count = 0,
        movementCount = 0,
        sourceLabel,
        footfallPayload,
        catchmentPayload,
        h3Payload,
        movementPayload,
        cannibalizationMetrics: nextMetrics = null,
        analyticalSummaries: nextSummaries = {
          hourlyProfile: [],
          storeRankings: [],
        },
      } = result;

      defaultCenterRef.current = {
        latitude: center?.latitude ?? 12.9279,
        longitude: center?.longitude ?? 77.6271,
        zoom: center?.zoom ?? 11,
      };

      const dataId = footfallPayload?.datasets?.info?.id || FOOTFALL_DATASET_ID;
      const catchmentDataId =
        catchmentPayload?.datasets?.info?.id || CATCHMENT_DATASET_ID;
      const h3DataId = h3Payload?.datasets?.info?.id || H3_GRID_DATASET_ID;
      const movementDataId =
        movementPayload?.datasets?.info?.id || MOVEMENT_DATASET_ID;

      const current3D = is3DModeRef.current;
      const activeStyleId = isNightModeRef.current
        ? 'midnight_commander'
        : 'carto_voyager';
      const mapConfig = createGeoPulseMapConfig(
        dataId,
        {
          latitude: center?.latitude,
          longitude: center?.longitude,
          zoom: center?.zoom,
          pitch: current3D ? 38 : 0,
          mapViewMode: current3D ? 'MODE_3D' : 'MODE_2D',
          styleType: activeStyleId,
        },
        catchmentDataId,
        h3DataId,
        movementDataId
      );

      mapConfig.config.mapStyle.styleType = activeStyleId;
      mapConfig.config.mapStyle.mapStyles = MAP_STYLES_BY_ID;

      const datasetsToAdd = [footfallPayload.datasets, catchmentPayload.datasets];
      if (h3Payload?.datasets) {
        datasetsToAdd.push(h3Payload.datasets);
      }
      if (movementPayload?.datasets) {
        datasetsToAdd.push(movementPayload.datasets);
      }

      dispatch(
        addDataToMap({
          datasets: datasetsToAdd,
          config: mapConfig,
          options: {
            centerMap: false,
            readOnly: false,
          },
        })
      );

      setIsH3Extruded(true);
      setCannibalizationMetrics(nextMetrics);
      setAnalyticalSummaries(nextSummaries);
      setMetaInfo({
        recordCount,
        h3Count,
        movementCount,
        sourceLabel,
        loadTimeMs: Math.round(performance.now() - startPerf),
      });
      setStatus('succeeded');
    } catch (err) {
      if (err?.name === 'AbortError' || signal.aborted || !mountedRef.current) return;
      setErrorMessage(
        err?.message || 'Unable to load Bengaluru spatial dataset.'
      );
      setStatus('failed');
    }
  }, [dispatch]);

  useEffect(() => {
    executeLoad();
    return () => {
      controllerRef.current?.abort();
    };
  }, [executeLoad]);

  const handleToggleNightMode = useCallback(() => {
    const nextNight = !isNightMode;
    const nextStyleId = nextNight ? 'midnight_commander' : 'carto_voyager';
    setIsNightMode(nextNight);
    dispatch(mapStyleChange(nextStyleId));
  }, [dispatch, isNightMode]);

  const handleToggle3D = useCallback(() => {
    const next3D = !is3DMode;
    setIs3DMode(next3D);
    dispatch(
      updateMap({
        pitch: next3D ? 38 : 0,
        bearing: 0,
        mapViewMode: next3D ? 'MODE_3D' : 'MODE_2D',
      })
    );
  }, [dispatch, is3DMode]);

  const handleToggleH3Layer = useCallback(() => {
    const nextVisible = !h3Visible;
    const upperBound = nextVisible ? 1000000000 : 0;
    setH3Visible(nextVisible);
    dispatch(setFilter(0, 'name', ['ping_count']));
    dispatch(setFilter(0, 'value', [0, upperBound]));
  }, [dispatch, h3Visible]);

  const handleToggleEnable3d = useCallback(() => {
    const nextExtruded = !isH3Extruded;
    setIsH3Extruded(nextExtruded);

    const h3Layer = layers.find(
      (layer) =>
        layer.type === 'hexagonId' ||
        layer.id?.toLowerCase().includes('h3') ||
        layer.config?.dataId === H3_GRID_DATASET_ID
    );

    if (h3Layer) {
      dispatch(layerVisConfigChange(h3Layer, { enable3d: nextExtruded }));
    }
  }, [dispatch, isH3Extruded, layers]);

  const handleResetCamera = useCallback(() => {
    const current3D = is3DModeRef.current;

    setTimeState({
      preset: 'all',
      hour: null,
      window: null,
    });

    dispatch(
      updateMap({
        latitude: defaultCenterRef.current.latitude,
        longitude: defaultCenterRef.current.longitude,
        zoom: defaultCenterRef.current.zoom,
        pitch: current3D ? 38 : 0,
        bearing: 0,
        mapViewMode: current3D ? 'MODE_3D' : 'MODE_2D',
      })
    );
  }, [dispatch]);

  const keplerProps = useMemo(
    () => ({
      id: 'map',
      mapboxApiAccessToken: '',
      mapStyles: CUSTOM_MAP_STYLES,
      mapStylesReplaceDefault: true,
      width: dimensions.width,
      height: dimensions.height,
    }),
    [dimensions.width, dimensions.height]
  );

  return (
    <div style={VIEWER_CONTAINER_STYLE}>
      {status === 'loading' && (
        <div style={OVERLAY_STYLE} role="status" aria-live="polite">
          <div>Loading Bengaluru retail stores &amp; 500m catchments...</div>
        </div>
      )}

      {status === 'empty' && (
        <div style={OVERLAY_STYLE} role="status">
          <div>No retail store records found to display on the map.</div>
          <button type="button" style={RETRY_BUTTON_STYLE} onClick={executeLoad}>
            Reload Data
          </button>
        </div>
      )}

      {status === 'failed' && (
        <div style={OVERLAY_STYLE} role="alert">
          <div>Failed to load map data: {errorMessage}</div>
          <button type="button" style={RETRY_BUTTON_STYLE} onClick={executeLoad}>
            Retry
          </button>
        </div>
      )}

      <div style={MAP_CANVAS_WRAPPER_STYLE(isNightMode)}>
        <KeplerGl {...keplerProps} />
      </div>

      {status === 'succeeded' && metaInfo.recordCount > 0 && (
        <>
          {kpiVisible && (
            <div style={KPI_STRIP_STYLE}>
              <MetricsGrid metrics={cannibalizationMetrics} compact />
            </div>
          )}

          {chartsVisible && (
            <div style={{ ...ANALYTICS_PANEL_STYLE, top: kpiVisible ? '112px' : '12px' }}>
              <AnalyticsWidgets
                hourlyProfile={analyticalSummaries.hourlyProfile}
                storeRankings={analyticalSummaries.storeRankings}
                selectedHour={timeState.hour}
              />
            </div>
          )}

          <div style={TIMELINE_WRAPPER_STYLE}>
            <HourlyTimelineControl
              selectedHour={timeState.hour}
              activeWindow={timeState.window}
              onTimeChange={setTimeState}
            />
          </div>

          <div style={STATUS_BADGE_STYLE}>
            Stores: {metaInfo.recordCount} | H3 Cells: {metaInfo.h3Count} | Arcs:{' '}
            {metaInfo.movementCount} | Source: {metaInfo.sourceLabel} | Load:{' '}
            {metaInfo.loadTimeMs}ms
          </div>

          <div style={QUICK_CONTROLS_STYLE} role="group" aria-label="Map quick controls">
            <button
              type="button"
              style={getControlButtonStyle(isNightMode)}
              onClick={handleToggleNightMode}
            >
              {isNightMode ? 'Night: On' : 'Night: Off'}
            </button>
            <button
              type="button"
              style={getControlButtonStyle(kpiVisible)}
              onClick={() => setKpiVisible((prev) => !prev)}
            >
              {kpiVisible ? 'KPIs: On' : 'KPIs: Off'}
            </button>
            <button
              type="button"
              style={getControlButtonStyle(chartsVisible)}
              onClick={() => setChartsVisible((prev) => !prev)}
            >
              {chartsVisible ? 'Charts: On' : 'Charts: Off'}
            </button>
            <button
              type="button"
              style={getControlButtonStyle(is3DMode)}
              onClick={handleToggle3D}
            >
              {is3DMode ? '3D View' : '2D View'}
            </button>
            <button
              type="button"
              style={getControlButtonStyle(h3Visible)}
              onClick={handleToggleH3Layer}
            >
              {h3Visible ? 'H3 Grid: On' : 'H3 Grid: Off'}
            </button>
            <button
              type="button"
              style={getControlButtonStyle(isH3Extruded)}
              onClick={handleToggleEnable3d}
            >
              {isH3Extruded ? '3D Hex: On' : '3D Hex: Off'}
            </button>
            <button
              type="button"
              style={getControlButtonStyle(false)}
              onClick={handleResetCamera}
            >
              Reset View
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default SpatialMapViewer;