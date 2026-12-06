export function createGeoPulseMapConfig(
  dataId = 'bengaluru_retail_stores',
  mapState = {},
  catchmentDataId = 'bengaluru_catchment_500m',
  h3DataId = 'bengaluru_h3_grid_res9',
  movementDataId = 'bengaluru_store_movement_arcs'
) {
  const defaultColors = [
    '#081D58', // Deep Navy
    '#225EA8', // Ocean Blue
    '#1D91C0', // Cyan-Blue
    '#2B8CBE', // Steel Teal
    '#2CA25F', // Emerald Green
    '#66C2A4', // Soft Mint-Teal
  ];

  const initialPitch = mapState.pitch ?? 38;

  return {
    version: 'v1',
    config: {
      visState: {
        filters: [
          {
            dataId: [h3DataId],
            id: 'h3_grid_visibility_filter',
            name: ['ping_count'],
            type: 'range',
            value: [0, 1000000000],
            enlarged: false,
            plotType: 'histogram',
            animationWindow: 'free',
            yAxis: null,
            speed: 1,
          },
        ],
        layers: [
          {
            id: 'geopulse_h3_grid_res9',
            type: 'hexagonId',
            config: {
              dataId: h3DataId,
              label: 'H3 Spatial Grid (Res 9)',
              color: [239, 145, 0],
              highlightColor: [252, 242, 26, 255],
              columns: {
                hex_id: 'hex_id',
              },
              isVisible: true,
              visConfig: {
                opacity: 0.58,
                enable3d: true,
                elevationScale: 2,
                colorRange: {
                  name: 'Global Warming',
                  type: 'sequential',
                  category: 'Uber',
                  colors: defaultColors,
                },
                coverage: 0.9,
                outline: true,
                allowHover: true,
                showHighlightColor: true,
              },
              hidden: false,
              textLabel: [],
            },
            visualChannels: {
              colorField: {
                name: 'ping_count',
                type: 'integer',
              },
              colorScale: 'quantile',
              elevationField: {
                name: 'ping_count',
                type: 'integer',
              },
              elevationScale: 'sqrt',
              sizeField: null,
              sizeScale: 'linear',
            },
          },
          {
            id: 'geopulse_footfall_heatmap',
            type: 'heatmap',
            config: {
              dataId,
              columnMode: 'points',
              label: 'Footfall Intensity Heatmap',
              color: [255, 153, 31],
              highlightColor: [252, 242, 26, 255],
              columns: {
                lat: 'lat',
                lng: 'lng',
              },
              isVisible: true,
              visConfig: {
                opacity: 0.8,
                colorRange: {
                  name: 'Global Warming',
                  type: 'sequential',
                  category: 'Uber',
                  colors: defaultColors,
                },
                radius: 35,
              },
              hidden: false,
              textLabel: [],
            },
            visualChannels: {
              weightField: {
                name: 'value',
                type: 'integer',
              },
              weightScale: 'linear',
            },
          },
          {
            id: 'geopulse_store_catchment_500m',
            type: 'geojson',
            config: {
              dataId: catchmentDataId,
              columnMode: 'geojson',
              label: '500m Store Catchment',
              color: [0, 180, 216],
              highlightColor: [252, 242, 26, 255],
              columns: {
                geojson: '_geojson',
              },
              isVisible: true,
              visConfig: {
                opacity: 0.22,
                outline: true,
                thickness: 2,
                strokeColor: [0, 229, 255],
                colorRange: {
                  name: 'Global Warming',
                  type: 'sequential',
                  category: 'Uber',
                  colors: defaultColors,
                },
                strokeColorRange: {
                  name: 'Global Warming',
                  type: 'sequential',
                  category: 'Uber',
                  colors: defaultColors,
                },
                radius: 10,
                filled: true,
                height: 0,
                wireframe: false,
                allowHover: true,
                showHighlightColor: true,
              },
              hidden: false,
              textLabel: [],
            },
            visualChannels: {
              colorField: null,
              colorScale: 'quantile',
              strokeColorField: null,
              strokeColorScale: 'quantile',
              sizeField: null,
              sizeScale: 'linear',
              heightField: null,
              heightScale: 'linear',
            },
          },
          {
            id: 'geopulse_store_movement_arcs',
            type: 'arc',
            config: {
              dataId: movementDataId,
              columnMode: 'points',
              label: 'Customer Movement Flows',
              color: [0, 229, 255],
              highlightColor: [252, 242, 26, 255],
              columns: {
                lat0: 'source_lat',
                lng0: 'source_lng',
                lat1: 'target_lat',
                lng1: 'target_lng',
              },
              isVisible: true,
              visConfig: {
                opacity: 0.75,
                thickness: 2.5,
                colorRange: {
                  name: 'Global Warming',
                  type: 'sequential',
                  category: 'Uber',
                  colors: defaultColors,
                },
                targetColor: [255, 195, 0],
                allowHover: true,
                showHighlightColor: true,
              },
              hidden: false,
              textLabel: [],
            },
            visualChannels: {
              colorField: {
                name: 'visitor_flow',
                type: 'integer',
              },
              colorScale: 'quantile',
              sizeField: {
                name: 'visitor_flow',
                type: 'integer',
              },
              sizeScale: 'linear',
            },
          },
          {
            id: 'geopulse_store_points',
            type: 'point',
            config: {
              dataId,
              columnMode: 'points',
              label: 'Retail Store Locations',
              color: [30, 129, 176],
              highlightColor: [252, 242, 26, 255],
              columns: {
                lat: 'lat',
                lng: 'lng',
              },
              isVisible: true,
              visConfig: {
                pulseTrigger: 'continuous',
                pulseTimeField: '',
                pulseDurationMs: 1000,
                glowEnabled: false,
                glowExtent: 2,
                glowStrength: 0.5,
                pulseEnabled: false,
                pulseMode: 'pulse',
                pulseSpeed: 1,
                pulseExpansion: 2,
                radius: 10,
                fixedRadius: false,
                opacity: 0.9,
                outline: true,
                thickness: 2,
                strokeColor: [255, 255, 255],
                colorRange: {
                  name: 'Global Warming',
                  type: 'sequential',
                  category: 'Uber',
                  colors: defaultColors,
                },
                strokeColorRange: {
                  name: 'Global Warming',
                  type: 'sequential',
                  category: 'Uber',
                  colors: defaultColors,
                },
                radiusRange: [0, 50],
                filled: true,
                billboard: false,
                allowHover: true,
                showNeighborOnHover: false,
                showHighlightColor: true,
              },
              hidden: false,
              textLabel: [],
            },
            visualChannels: {
              colorField: null,
              colorScale: 'quantile',
              strokeColorField: null,
              strokeColorScale: 'quantile',
              sizeField: null,
              sizeScale: 'linear',
            },
          },
        ],
        effects: [],
        annotations: [],
        interactionConfig: {
          tooltip: {
            fieldsToShow: {
              [dataId]: [
                { name: 'id', format: null },
                { name: 'store_name', format: null },
                { name: 'value', format: null },
                { name: 'category', format: null },
                { name: 'timestamp', format: 'L LTS' },
              ],
              [catchmentDataId]: [
                { name: 'store_id', format: null },
                { name: 'id', format: null },
                { name: 'store_name', format: null },
                { name: 'category', format: null },
                { name: 'gross_area_sqft', format: null },
                { name: 'value', format: null },
                { name: 'radius_m', format: null },
              ],
              [h3DataId]: [
                { name: 'hex_id', format: null },
                { name: 'store_id', format: null },
                { name: 'ping_count', format: null },
                { name: 'unique_visitors', format: null },
              ],
              [movementDataId]: [
                { name: 'source_store_name', format: null },
                { name: 'target_store_name', format: null },
                { name: 'visitor_flow', format: null },
              ],
            },
            timezone: null,
            compareMode: false,
            compareType: 'absolute',
            enabled: true,
          },
          legend: {
            hideInvisibleLayers: false,
            enabled: false,
          },
          brush: {
            size: 2.5,
            enabled: false,
          },
          geocoder: {
            limitSearch: false,
            color: [255, 0, 0],
            enabled: false,
          },
          coordinate: {
            enabled: false,
          },
          annotation: {
            enabled: false,
          },
          zoomOpacity: {
            controllers: [],
            enabled: false,
          },
        },
        layerBlending: 'normal',
        overlayBlending: 'normal',
        splitMaps: [],
        animationConfig: {
          currentTime: null,
          speed: 1,
          timeFormat: null,
          timezone: null,
        },
        editor: {
          features: [],
          visible: true,
        },
        layerOrder: [
          'geopulse_store_points',
          'geopulse_store_movement_arcs',
          'geopulse_store_catchment_500m',
          'geopulse_h3_grid_res9',
          'geopulse_footfall_heatmap',
        ],
        groupBys: [],
        joins: [],
      },
      mapState: {
        bearing: mapState.bearing ?? 0,
        dragRotate: true,
        latitude: mapState.latitude ?? 12.9279,
        longitude: mapState.longitude ?? 77.6271,
        pitch: initialPitch,
        zoom: mapState.zoom ?? 11,
        isSplit: false,
        isViewportSynced: true,
        isZoomLocked: false,
        splitMapViewports: [],
        maxPitch: 60,
        mapSplitMode: 'SINGLE_MAP',
        swipeComparePercentage: 50,
        mapViewMode: mapState.mapViewMode ?? (initialPitch > 0 ? 'MODE_3D' : 'MODE_2D'),
      },
      mapStyle: {
        styleType: mapState.styleType ?? 'carto_dark',
        topLayerGroups: {},
        visibleLayerGroups: {
          label: true,
          road: true,
          water: true,
        },
        threeDBuildingColor: [233.71862868880427, 230.92517894351974, 226.26942936804556],
        backgroundColor: [0, 0, 0],
        mapStyles: {},
      },
      uiState: {
        locale: 'en',
        theme: 'dark',
      },
    },
  };
}