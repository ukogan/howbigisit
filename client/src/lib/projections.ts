// Mock projection calculations for MVP
// In a full implementation, these would use real projection math

export function calculateScale(y: number): number {
  // Simple mock calculation - smaller at top (north), larger at bottom (south)
  const mapHeight = 600;
  const normalizedY = Math.max(0, Math.min(1, y / mapHeight));
  
  // Scale from 0.6 at top to 1.4 at bottom
  const scale = 0.6 + (normalizedY * 0.8);
  return Math.round(scale * 100) / 100;
}

export function calculateLatitude(y: number): number {
  const mapHeight = 600;
  const normalizedY = Math.max(0, Math.min(1, y / mapHeight));
  
  // Latitude from 50°N at top to 25°N at bottom
  const lat = 50 - (normalizedY * 25);
  return Math.round(lat);
}
