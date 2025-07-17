import { useRef, useEffect, useState } from "react";
import * as d3 from "d3";
import { statesDataPromise, StateData } from "@/data/states";
import { UseMapInteractionReturn } from "@/hooks/useMapInteraction";
import { calculateScale } from "@/lib/projections";

interface USMapProps {
  mapInteraction: UseMapInteractionReturn;
}

export default function USMap({ mapInteraction }: USMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [statesData, setStatesData] = useState<StateData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const {
    selectedState,
    selectState,
    deselectState,
    moveState,
    scalingEnabled,
    updatePositionInfo,
    isDragging,
    setIsDragging,
    dragOffset,
    setDragOffset
  } = mapInteraction;

  // Use refs to hold current state values for event handlers
  const selectedStateRef = useRef(selectedState);
  const isDraggingRef = useRef(isDragging);
  const dragOffsetRef = useRef(dragOffset);
  const moveStateRef = useRef(moveState);
  const updatePositionInfoRef = useRef(updatePositionInfo);
  const scalingEnabledRef = useRef(scalingEnabled);
  
  // Load states data on mount
  useEffect(() => {
    statesDataPromise.then(data => {
      setStatesData(data);
      setIsLoading(false);
    });
  }, []);

  // Update refs when state changes
  useEffect(() => {
    selectedStateRef.current = selectedState;
    isDraggingRef.current = isDragging;
    dragOffsetRef.current = dragOffset;
    moveStateRef.current = moveState;
    updatePositionInfoRef.current = updatePositionInfo;
    scalingEnabledRef.current = scalingEnabled;
  }, [selectedState, isDragging, dragOffset, moveState, updatePositionInfo, scalingEnabled]);

  // Initialize SVG and render states
  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const width = 1000;
    const height = 600;

    // Clear previous content
    svg.selectAll("*").remove();

    // Background
    svg.append("rect")
      .attr("width", "100%")
      .attr("height", "100%")
      .attr("fill", "hsl(248, 50%, 99%)")
      .attr("stroke", "hsl(214, 32%, 91%)")
      .attr("stroke-width", 1)
      .on("click", function() {
        if (!isDragging) {
          deselectState();
        }
      });

    // Grid pattern
    const defs = svg.append("defs");
    const pattern = defs.append("pattern")
      .attr("id", "grid")
      .attr("width", 50)
      .attr("height", 50)
      .attr("patternUnits", "userSpaceOnUse");
    
    pattern.append("path")
      .attr("d", "M 50 0 L 0 0 0 50")
      .attr("fill", "none")
      .attr("stroke", "hsl(214, 32%, 91%)")
      .attr("stroke-width", 0.5)
      .attr("opacity", 0.3);

    svg.append("rect")
      .attr("width", "100%")
      .attr("height", "100%")
      .attr("fill", "url(#grid)")
      .on("click", function() {
        if (!isDragging) {
          deselectState();
        }
      });

    // Latitude reference lines
    const latitudeGroup = svg.append("g")
      .attr("id", "latitudeLines")
      .attr("opacity", 0.3);

    const latitudes = [
      { y: 150, label: "50°N" },
      { y: 300, label: "40°N" },
      { y: 450, label: "30°N" }
    ];

    latitudes.forEach(({ y, label }) => {
      latitudeGroup.append("line")
        .attr("x1", 0)
        .attr("y1", y)
        .attr("x2", width)
        .attr("y2", y)
        .attr("stroke", "hsl(215, 20%, 65%)")
        .attr("stroke-width", 1)
        .attr("stroke-dasharray", "5,5");

      latitudeGroup.append("text")
        .attr("x", 10)
        .attr("y", y - 5)
        .attr("fill", "hsl(215, 25%, 42%)")
        .attr("font-size", 12)
        .text(label);
    });

    // Create layered groups for proper z-index management
    const baseStatesGroup = svg.append("g").attr("id", "baseStatesGroup");
    const selectedStateGroup = svg.append("g").attr("id", "selectedStateGroup");

    // D3 geo path generator for rendering geometries
    const path = d3.geoPath();

    // Render states only if data is loaded
    if (!isLoading && statesData.length > 0) {
      statesData.forEach(state => {
        // Create base state (always visible in original position)
        const baseStatePath = baseStatesGroup.append("path")
          .attr("id", `base-${state.id}`)
          .attr("d", path(state.geometry))
          .attr("fill", "hsl(215, 13%, 42%)")
          .attr("stroke", "hsl(215, 25%, 27%)")
          .attr("stroke-width", 1)
          .attr("cursor", "pointer")
          .style("transition", "all 0.2s ease")
          .datum(state);

        // Get the actual bounding box of the rendered SVG path
        const pathElement = baseStatePath.node() as SVGPathElement;
        const bbox = pathElement.getBBox();
        const centroidX = bbox.x + bbox.width / 2;
        const centroidY = bbox.y + bbox.height / 2;
        
        // Update the state object with correct centroid
        state.originalX = centroidX;
        state.originalY = centroidY;
        state.centroid = [centroidX, centroidY];

        // Create movable state copy (only visible when selected)
        const movableStatePath = selectedStateGroup.append("path")
          .attr("id", `movable-${state.id}`)
          .attr("d", path(state.geometry))
          .attr("fill", "hsl(207, 90%, 54%)")
          .attr("stroke", "hsl(207, 90%, 44%)")
          .attr("stroke-width", 2)
          .attr("cursor", "grab")
          .style("visibility", "hidden")
          .datum(state);

        // Add hover effect to base state
        baseStatePath.on("mouseenter", function() {
          if (selectedState?.id !== state.id) {
            d3.select(this).attr("stroke-width", 2);
          }
        }).on("mouseleave", function() {
          if (selectedState?.id !== state.id) {
            d3.select(this).attr("stroke-width", 1);
          }
        });

        // Click handler for base state
        baseStatePath.on("click", function(event) {
          event.stopPropagation();
          if (isDragging) return;

          if (selectedState?.id === state.id) {
            deselectState();
          } else {
            selectState(state);
          }
        });

        // Add drag handlers to both base and movable states
        const addDragHandlers = (element: any) => {
          element.on("mousedown", function(event: any) {
            if (selectedStateRef.current?.id !== state.id) return;

            const [mouseX, mouseY] = d3.pointer(event, svgRef.current);
            const movableElement = svg.select(`#movable-${state.id}`);
            
            // Get current transform to calculate offset from current position
            const currentTransform = movableElement.attr("transform");
            const match = currentTransform.match(/translate\(([^,]+),\s*([^)]+)\)/);
            const currentX = match ? parseFloat(match[1]) : 500;
            const currentY = match ? parseFloat(match[2]) : 300;
            
            const offset = {
              x: currentX - mouseX,
              y: currentY - mouseY
            };
            
            setDragOffset(offset);
            setIsDragging(true);
            movableElement.classed("dragging", true);

            event.preventDefault();
            event.stopPropagation();
          });
        };

        // Add drag handlers to both base and movable states
        addDragHandlers(baseStatePath);
        addDragHandlers(movableStatePath);
      });
    }

    // Global mouse handlers
    const handleMouseMove = (event: MouseEvent) => {
      if (!isDraggingRef.current || !selectedStateRef.current) {
        return;
      }

      const [x, y] = d3.pointer(event, svgRef.current);
      let newX = x + dragOffsetRef.current.x;
      let newY = y + dragOffsetRef.current.y;

      // Canvas boundaries (with padding)
      const padding = 50;
      const canvasWidth = 1000;
      const canvasHeight = 600;
      
      // Constrain to canvas boundaries
      newX = Math.max(padding, Math.min(canvasWidth - padding, newX));
      newY = Math.max(padding, Math.min(canvasHeight - padding, newY));

      // Move the movable state copy
      if (selectedStateRef.current) {
        const movableElement = svg.select(`#movable-${selectedStateRef.current.id}`);
        const scale = scalingEnabledRef.current ? calculateScale(newY) : 1;
        
        // Calculate the state's centroid offset to keep it centered properly
        const stateCentroid = selectedStateRef.current.centroid || [0, 0];
        const adjustedX = newX - stateCentroid[0];
        const adjustedY = newY - stateCentroid[1];
        
        movableElement.attr("transform", `translate(${adjustedX}, ${adjustedY}) scale(${scale})`);
      }
      updatePositionInfoRef.current(newY);

      event.preventDefault();
    };

    const handleMouseUp = () => {
      if (isDraggingRef.current && selectedStateRef.current) {
        svg.select(`#movable-${selectedStateRef.current.id}`).classed("dragging", false);
        setIsDragging(false);
      }
    };

    // Add global event listeners
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    // Touch handlers for mobile
    const handleTouchStart = (event: TouchEvent) => {
      if (!isDragging || !selectedState) return;
      event.preventDefault();
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (!isDragging || !selectedState) return;
      const touch = event.touches[0];
      const mouseEvent = new MouseEvent("mousemove", {
        clientX: touch.clientX,
        clientY: touch.clientY
      });
      handleMouseMove(mouseEvent);
      event.preventDefault();
    };

    const handleTouchEnd = () => {
      handleMouseUp();
    };

    document.addEventListener("touchstart", handleTouchStart);
    document.addEventListener("touchmove", handleTouchMove);
    document.addEventListener("touchend", handleTouchEnd);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
    };
  }, [statesData, isLoading]); // Re-render when states data changes

  // Update selected state appearance
  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    
    // Reset all base states
    svg.selectAll("#baseStatesGroup path")
      .attr("fill", "hsl(215, 13%, 42%)")
      .attr("cursor", "pointer")
      .classed("state-selected", false);

    // Hide all movable states
    svg.selectAll("#selectedStateGroup path")
      .style("visibility", "hidden");

    // Show and position selected state
    if (selectedState) {
      // Highlight base state
      svg.select(`#base-${selectedState.id}`)
        .attr("fill", "hsl(207, 90%, 54%)")
        .attr("cursor", "grab")
        .classed("state-selected", true);

      // Show movable copy at absolute viewBox center
      // Calculate the state's centroid offset to center it properly
      const stateCentroid = selectedState.centroid || [0, 0];
      const centerX = 500 - stateCentroid[0];
      const centerY = 300 - stateCentroid[1];
      
      const movableState = svg.select(`#movable-${selectedState.id}`)
        .style("visibility", "visible")
        .attr("transform", `translate(${centerX}, ${centerY}) scale(1)`);
    }
  }, [selectedState]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[600px] border border-slate-100 rounded-lg">
        <div className="text-slate-600">Loading US states data...</div>
      </div>
    );
  }

  return (
    <svg
      ref={svgRef}
      width="100%"
      height="100%"
      viewBox="0 0 1000 600"
      className="border border-slate-100 rounded-lg"
      style={{ touchAction: 'none' }}
    />
  );
}