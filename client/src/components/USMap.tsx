import { useRef, useEffect, useState } from "react";
import * as d3 from "d3";
import { statesDataPromise, StateData } from "@/data/states";
import { UseMapInteractionReturn } from "@/hooks/useMapInteraction";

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
  }, [selectedState, isDragging, dragOffset, moveState, updatePositionInfo]);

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

    // States group
    const statesGroup = svg.append("g").attr("id", "statesGroup");

    // D3 geo path generator for rendering geometries
    const path = d3.geoPath();

    // Render states only if data is loaded
    if (!isLoading && statesData.length > 0) {
      statesData.forEach(state => {
        const statePath = statesGroup.append("path")
          .attr("id", state.id)
          .attr("d", path(state.geometry))
          .attr("fill", "hsl(215, 13%, 42%)")
          .attr("stroke", "hsl(215, 25%, 27%)")
          .attr("stroke-width", 1)
          .attr("cursor", "pointer")
          .style("transition", "all 0.2s ease")
          .datum(state);

        // Add hover effect
        statePath.on("mouseenter", function() {
          if (selectedState?.id !== state.id) {
            d3.select(this).attr("stroke-width", 2);
          }
        }).on("mouseleave", function() {
          if (selectedState?.id !== state.id) {
            d3.select(this).attr("stroke-width", 1);
          }
        });

        // Click handler
        statePath.on("click", function(event) {
          event.stopPropagation();
          if (isDragging) return;

          if (selectedState?.id === state.id) {
            deselectState();
          } else {
            selectState(state);
          }
        });

        // Drag handlers
        statePath.on("mousedown", function(event) {
          if (selectedStateRef.current?.id !== state.id) return;

          const [mouseX, mouseY] = d3.pointer(event, svgRef.current);
          const element = d3.select(this);
          
          // Get current transform if it exists, otherwise use original position
          const currentTransform = element.attr("transform");
          let currentX = state.originalX;
          let currentY = state.originalY;
          
          if (currentTransform) {
            const match = currentTransform.match(/translate\(([^,]+),([^)]+)\)/);
            if (match) {
              currentX = parseFloat(match[1]);
              currentY = parseFloat(match[2]);
            }
          }
          
          const offset = {
            x: currentX - mouseX,
            y: currentY - mouseY
          };
          
          setDragOffset(offset);
          setIsDragging(true);
          element.classed("dragging", true);

          event.preventDefault();
          event.stopPropagation();
        });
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

      moveStateRef.current(selectedStateRef.current, newX, newY);
      updatePositionInfoRef.current(newY);

      event.preventDefault();
    };

    const handleMouseUp = () => {
      if (isDraggingRef.current && selectedStateRef.current) {
        svg.select(`#${selectedStateRef.current.id}`).classed("dragging", false);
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
    
    // Reset all states
    svg.selectAll("path")
      .attr("fill", "hsl(215, 13%, 42%)")
      .attr("cursor", "pointer")
      .classed("state-selected", false);

    // Highlight selected state
    if (selectedState) {
      svg.select(`#${selectedState.id}`)
        .attr("fill", "hsl(207, 90%, 54%)")
        .attr("cursor", "grab")
        .classed("state-selected", true);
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