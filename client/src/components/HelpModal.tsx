import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HelpModal({ isOpen, onClose }: HelpModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>How it works</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 text-sm text-gray-600">
          <p>• Click on any state to select it (highlighted in blue)</p>
          <p>• Drag selected states to move them around the map</p>
          <p>• States automatically resize based on their latitude position</p>
          <p>• Toggle the scaling feature on/off using the switch</p>
          <p>• Use the reset button to return all states to their original positions</p>
        </div>
        <div className="flex justify-end mt-6">
          <Button onClick={onClose}>
            Got it
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
