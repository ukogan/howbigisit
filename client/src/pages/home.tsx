import { useState } from "react";
import USMap from "@/components/USMap";
import ControlPanel from "@/components/ControlPanel";
import StatsPanel from "@/components/StatsPanel";
import HelpModal from "@/components/HelpModal";
import { useMapInteraction } from "@/hooks/useMapInteraction";

export default function Home() {
  const [showHelp, setShowHelp] = useState(false);
  const mapInteraction = useMapInteraction();

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">US State Size Comparison</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Compare state sizes across different latitudes</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Controls Panel */}
        <ControlPanel
          scalingEnabled={mapInteraction.scalingEnabled}
          onScalingToggle={mapInteraction.toggleScaling}
          selectedState={mapInteraction.selectedState}
          onReset={mapInteraction.resetAllStates}
          onShowHelp={() => setShowHelp(true)}
        />

        {/* Map Container */}
        <div className="mb-6 bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <div className="map-container relative w-full" style={{ height: '600px' }}>
            <USMap mapInteraction={mapInteraction} />
          </div>
        </div>

        {/* Information Panel */}
        <StatsPanel
          selectedState={mapInteraction.selectedState}
          scalingFactor={mapInteraction.scalingFactor}
          latitude={mapInteraction.latitude}
        />
      </main>

      {/* Help Modal */}
      <HelpModal
        isOpen={showHelp}
        onClose={() => setShowHelp(false)}
      />
    </div>
  );
}
