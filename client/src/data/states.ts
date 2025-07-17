export interface StateData {
  id: string;
  name: string;
  geometry: any; // GeoJSON geometry object
  originalX: number;
  originalY: number;
  centroid: [number, number];
  area: number;
}

import * as topojson from 'topojson-client';

// Function to fetch authentic US states data
async function fetchUSStatesData(): Promise<StateData[]> {
  try {
    // Fetch the authentic US states data from the CDN
    const response = await fetch('https://cdn.jsdelivr.net/npm/us-atlas@3/states-albers-10m.json');
    const topoData = await response.json();
    
    // Convert TopoJSON to GeoJSON features
    const geoStates = topojson.feature(topoData, topoData.objects.states);
    
    const states: StateData[] = [];
    
    geoStates.features.forEach((feature: any) => {
      const geometry = feature.geometry;
      const properties = feature.properties;
      
      // Skip if missing required properties
      if (!properties?.name || !feature.id) return;
      
      // Create a simple bounding box-based centroid calculation
      let bounds = [[Infinity, Infinity], [-Infinity, -Infinity]];
      
      // Function to process coordinates and update bounds
      const processBounds = (coords: any[]) => {
        if (typeof coords[0] === 'number') {
          bounds[0][0] = Math.min(bounds[0][0], coords[0]);
          bounds[0][1] = Math.min(bounds[0][1], coords[1]);
          bounds[1][0] = Math.max(bounds[1][0], coords[0]);
          bounds[1][1] = Math.max(bounds[1][1], coords[1]);
        } else {
          coords.forEach(processBounds);
        }
      };
      
      // Process all coordinate arrays
      if (geometry.type === 'Polygon') {
        geometry.coordinates.forEach(processBounds);
      } else if (geometry.type === 'MultiPolygon') {
        geometry.coordinates.forEach((polygon: any[]) => {
          polygon.forEach(processBounds);
        });
      }
      
      // Calculate centroid from bounding box
      const centroid = [
        (bounds[0][0] + bounds[1][0]) / 2,
        (bounds[0][1] + bounds[1][1]) / 2
      ];
      
      // State area approximation (simplified calculation)
      const width = bounds[1][0] - bounds[0][0];
      const height = bounds[1][1] - bounds[0][1];
      const area = width * height;
      
      // Clean state name for ID
      const id = properties.name.toLowerCase().replace(/\s+/g, '_');
      
      states.push({
        id,
        name: properties.name,
        geometry: feature.geometry,
        originalX: centroid[0],
        originalY: centroid[1],
        centroid,
        area: Math.floor(area)
      });
    });
    
    return states;
  } catch (error) {
    console.error('Error fetching US states data:', error);
    return [];
  }
}

// Export a promise that resolves to the states data
export const statesDataPromise = fetchUSStatesData();

// For backwards compatibility, export a temporary empty array
// This will be replaced by the actual data when loaded
export let statesData: StateData[] = [];

// Load the data and update the export
statesDataPromise.then(data => {
  statesData = data;
});