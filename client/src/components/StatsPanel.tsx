import { StateData } from "@/data/states";

interface StatsPanelProps {
  selectedState: StateData | null;
  scalingFactor: number;
  latitude: number;
}

export default function StatsPanel({ selectedState, scalingFactor, latitude }: StatsPanelProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">
            {selectedState ? 1 : 0}
          </div>
          <div className="text-sm text-gray-600">States Selected</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-emerald-600">
            {scalingFactor.toFixed(1)}x
          </div>
          <div className="text-sm text-gray-600">Current Scale</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-600">
            {latitude}°N
          </div>
          <div className="text-sm text-gray-600">Current Latitude</div>
        </div>
      </div>
    </div>
  );
}
