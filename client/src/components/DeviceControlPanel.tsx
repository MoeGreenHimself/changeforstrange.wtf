import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Zap, Wifi, WifiOff } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface Device {
  id: number;
  deviceType: "lovense" | "wevibe" | "other";
  deviceName: string;
  isConnected: number;
}

interface DeviceControlPanelProps {
  streamId: string;
  creatorOnly?: boolean;
}

export function DeviceControlPanel({
  streamId,
  creatorOnly = false,
}: DeviceControlPanelProps) {
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [intensity, setIntensity] = useState(50);
  const [pattern, setPattern] = useState("vibrate");

  const { data: devices } = trpc.deviceControl.getConnectedDevices.useQuery();
  const sendCommandMutation = trpc.deviceControl.sendCommand.useMutation();

  const patterns = [
    { id: "vibrate", label: "Vibrate" },
    { id: "pulse", label: "Pulse" },
    { id: "wave", label: "Wave" },
    { id: "escalate", label: "Escalate" },
  ];

  const handleSendCommand = async () => {
    if (!selectedDevice) return;

    try {
      await sendCommandMutation.mutateAsync({
        streamId,
        deviceType: selectedDevice.deviceType,
        command: pattern,
        intensity,
        duration: 5000,
      });
    } catch (error) {
      console.error("Failed to send command:", error);
    }
  };

  if (!devices || devices.length === 0) {
    return (
      <Card className="bg-secondary/50 border-primary/20 p-4">
        <div className="text-center text-muted-foreground text-sm">
          <WifiOff className="h-8 w-8 mx-auto mb-2 opacity-50" />
          No devices connected
        </div>
      </Card>
    );
  }

  return (
    <Card className="bg-secondary/50 border-primary/20 p-4 space-y-4">
      <div className="flex items-center gap-2">
        <Zap className="h-5 w-5 text-primary" />
        <h3 className="font-semibold text-foreground">Device Control</h3>
      </div>

      {/* Device Selection */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">
          Connected Devices
        </label>
        <div className="grid grid-cols-2 gap-2">
          {devices.map((device: Device) => (
            <Button
              key={device.id}
              variant={selectedDevice?.id === device.id ? "default" : "outline"}
              className={`text-xs ${
                selectedDevice?.id === device.id
                  ? "bg-primary"
                  : "border-primary/20"
              }`}
              onClick={() => setSelectedDevice(device)}
            >
              <Wifi className="h-3 w-3 mr-1" />
              {device.deviceName}
            </Button>
          ))}
        </div>
      </div>

      {selectedDevice && (
        <>
          {/* Intensity Slider */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Intensity: {intensity}%
            </label>
            <Slider
              value={[intensity]}
              onValueChange={(value) => setIntensity(value[0])}
              min={0}
              max={100}
              step={5}
              className="w-full"
            />
          </div>

          {/* Pattern Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Pattern
            </label>
            <div className="grid grid-cols-2 gap-2">
              {patterns.map((p) => (
                <Button
                  key={p.id}
                  variant={pattern === p.id ? "default" : "outline"}
                  size="sm"
                  className={`text-xs ${
                    pattern === p.id
                      ? "bg-primary"
                      : "border-primary/20 text-foreground"
                  }`}
                  onClick={() => setPattern(p.id)}
                >
                  {p.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Send Button */}
          <Button
            onClick={handleSendCommand}
            className="w-full bg-primary hover:bg-primary/90"
            disabled={!selectedDevice}
          >
            <Zap className="h-4 w-4 mr-2" />
            Send Command
          </Button>
        </>
      )}
    </Card>
  );
}
