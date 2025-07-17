import { useState, useCallback } from "react";
import * as d3 from "d3";
import { StateData } from "@/data/states";
import { calculateScale, calculateLatitude } from "@/lib/projections";

export interface UseMapInteractionReturn {
  selectedState: StateData | null;
  scalingEnabled: boolean;
  scalingFactor: number;
  latitude: number;
  isDragging: boolean;
  dragOffset: { x: number; y: number };
  selectState: (state: StateData) => void;
  deselectState: () => void;
  toggleScaling: () => void;
  moveState: (state: StateData, x: number, y: number) => void;
  updatePositionInfo: (y: number) => void;
  resetAllStates: () => void;
  setIsDragging: (dragging: boolean) => void;
  setDragOffset: (offset: { x: number; y: number }) => void;
}

export function useMapInteraction(): UseMapInteractionReturn {
  const [selectedState, setSelectedState] = useState<StateData | null>(null);
  const [scalingEnabled, setScalingEnabled] = useState(true);
  const [scalingFactor, setScalingFactor] = useState(1.0);
  const [latitude, setLatitude] = useState(40);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const selectState = useCallback((state: StateData) => {
    setSelectedState(state);
  }, []);

  const deselectState = useCallback(() => {
    setSelectedState(null);
    setScalingFactor(1.0);
    setLatitude(40);
  }, []);

  const toggleScaling = useCallback(() => {
    setScalingEnabled(prev => !prev);
  }, []);

  const moveState = useCallback((state: StateData, x: number, y: number) => {
    const element = d3.select(`#${state.id}`);
    console.log('moveState called:', { stateId: state.id, x, y, scalingEnabled });
    
    if (scalingEnabled) {
      const scale = calculateScale(y);
      const transform = `translate(${x}, ${y}) scale(${scale})`;
      console.log('Setting transform:', transform);
      element.attr("transform", transform);
    } else {
      const transform = `translate(${x}, ${y})`;
      console.log('Setting transform:', transform);
      element.attr("transform", transform);
    }
    
    // Check if element exists and transform was applied
    console.log('Element found:', !element.empty());
    console.log('Transform applied:', element.attr("transform"));
  }, [scalingEnabled]);

  const updatePositionInfo = useCallback((y: number) => {
    if (scalingEnabled) {
      const scale = calculateScale(y);
      setScalingFactor(scale);
    }
    
    const lat = calculateLatitude(y);
    setLatitude(lat);
  }, [scalingEnabled]);

  const resetAllStates = useCallback(() => {
    d3.selectAll("path").attr("transform", "");
    setSelectedState(null);
    setScalingFactor(1.0);
    setLatitude(40);
  }, []);

  return {
    selectedState,
    scalingEnabled,
    scalingFactor,
    latitude,
    isDragging,
    dragOffset,
    selectState,
    deselectState,
    toggleScaling,
    moveState,
    updatePositionInfo,
    resetAllStates,
    setIsDragging,
    setDragOffset
  };
}
