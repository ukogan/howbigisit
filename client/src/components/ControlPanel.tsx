import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { StateData } from "@/data/states";

interface ControlPanelProps {
  scalingEnabled: boolean;
  onScalingToggle: () => void;
  selectedState: StateData | null;
  onReset: () => void;
  onShowHelp: () => void;
}

export default function ControlPanel({
  scalingEnabled,
  onScalingToggle,
  selectedState,
  onReset,
  onShowHelp
}: ControlPanelProps) {
  return (
    <div className="mb-6 bg-white rounded-lg shadow-sm border border-slate-200 p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3">
            <Switch
              id="scalingToggle"
              checked={scalingEnabled}
              onCheckedChange={onScalingToggle}
            />
            <label htmlFor="scalingToggle" className="text-sm font-medium text-gray-700">
              Enable Size Scaling
            </label>
          </div>
          <div className="text-sm text-gray-600">
            <span>
              {selectedState 
                ? `${selectedState.name} selected - drag to move`
                : 'Click a state to select it'
              }
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            onClick={onReset}
            className="text-sm"
          >
            Reset All
          </Button>
          <Button
            onClick={onShowHelp}
            className="text-sm"
          >
            How it works
          </Button>
        </div>
      </div>
    </div>
  );
}
