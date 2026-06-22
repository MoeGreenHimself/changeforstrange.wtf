/**
 * Lovense Bluetooth Toy Integration
 * Handles connection and control of Lovense interactive devices
 */

export type LovenseDeviceType = 'lush' | 'nora' | 'edge' | 'hush' | 'domi' | 'ferri' | 'unknown';

export interface LovenseDevice {
  id: string;
  type: LovenseDeviceType;
  name: string;
  connected: boolean;
  battery: number;
  lastConnected?: number;
}

export interface VibrationPattern {
  id: string;
  name: string;
  duration: number; // milliseconds
  intensity: number; // 0-100
  pattern: number[]; // Array of intensity values over time
  description: string;
}

export interface TipTrigger {
  tipAmount: number;
  pattern: VibrationPattern;
  duration: number;
  intensity: number;
}

class LovenseIntegration {
  private devices: Map<string, LovenseDevice> = new Map();
  private isConnected = false;
  private listeners: Map<string, Set<Function>> = new Map();
  private vibrationPatterns: Map<string, VibrationPattern> = new Map();
  private tipTriggers: TipTrigger[] = [];
  private currentVibration: NodeJS.Timeout | null = null;

  constructor() {
    this.initializePatterns();
    this.initializeTipTriggers();
  }

  /**
   * Initialize default vibration patterns
   */
  private initializePatterns(): void {
    const patterns: VibrationPattern[] = [
      {
        id: 'gentle-pulse',
        name: 'Gentle Pulse',
        duration: 2000,
        intensity: 30,
        pattern: [30, 30, 0, 30, 30, 0],
        description: 'Soft pulsing vibration',
      },
      {
        id: 'medium-vibrate',
        name: 'Medium Vibrate',
        duration: 1500,
        intensity: 50,
        pattern: [50, 50, 50, 50],
        description: 'Steady medium vibration',
      },
      {
        id: 'intense-pulse',
        name: 'Intense Pulse',
        duration: 1000,
        intensity: 100,
        pattern: [100, 0, 100, 0, 100],
        description: 'Strong pulsing vibration',
      },
      {
        id: 'wave',
        name: 'Wave',
        duration: 3000,
        intensity: 75,
        pattern: [20, 40, 60, 80, 100, 80, 60, 40, 20],
        description: 'Wave-like intensity buildup',
      },
      {
        id: 'rapid-fire',
        name: 'Rapid Fire',
        duration: 1000,
        intensity: 80,
        pattern: [80, 0, 80, 0, 80, 0, 80, 0],
        description: 'Rapid on-off vibration',
      },
      {
        id: 'crescendo',
        name: 'Crescendo',
        duration: 2500,
        intensity: 100,
        pattern: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
        description: 'Gradually increasing intensity',
      },
    ];

    patterns.forEach((p) => this.vibrationPatterns.set(p.id, p));
  }

  /**
   * Initialize tip-triggered vibration patterns
   */
  private initializeTipTriggers(): void {
    this.tipTriggers = [
      { tipAmount: 5, pattern: this.vibrationPatterns.get('gentle-pulse')!, duration: 2000, intensity: 30 },
      { tipAmount: 10, pattern: this.vibrationPatterns.get('medium-vibrate')!, duration: 1500, intensity: 50 },
      { tipAmount: 25, pattern: this.vibrationPatterns.get('intense-pulse')!, duration: 1000, intensity: 100 },
      { tipAmount: 50, pattern: this.vibrationPatterns.get('wave')!, duration: 3000, intensity: 75 },
      { tipAmount: 100, pattern: this.vibrationPatterns.get('rapid-fire')!, duration: 1000, intensity: 80 },
      { tipAmount: 250, pattern: this.vibrationPatterns.get('crescendo')!, duration: 2500, intensity: 100 },
    ];
  }

  /**
   * Connect to Lovense device
   */
  async connectDevice(): Promise<boolean> {
    try {
      // Check if browser supports WebBluetooth API
      if (!('bluetooth' in navigator)) {
        throw new Error('Bluetooth not supported in this browser');
      }

      // Request device
      const device = await (navigator as any).bluetooth.requestDevice({
        filters: [
          { services: ['180a'] }, // Generic Access service
        ],
        optionalServices: [
          '0000180a-0000-1000-8000-00805f9b34fb', // Device Information Service
        ],
      });

      if (!device) {
        return false;
      }

      // Get device type (simplified - in production would parse device name)
      const deviceType = this.parseDeviceType(device.name || '');
      const lovenseDevice: LovenseDevice = {
        id: device.id,
        type: deviceType,
        name: device.name || 'Unknown Device',
        connected: true,
        battery: 100,
        lastConnected: Date.now(),
      };

      this.devices.set(device.id, lovenseDevice);
      this.isConnected = true;
      this.emit('deviceConnected', lovenseDevice);

      return true;
    } catch (error) {
      console.error('Failed to connect Lovense device:', error);
      this.emit('connectionError', error);
      return false;
    }
  }

  /**
   * Disconnect device
   */
  disconnectDevice(deviceId: string): void {
    const device = this.devices.get(deviceId);
    if (device) {
      device.connected = false;
      this.emit('deviceDisconnected', device);

      if (this.devices.size === 0) {
        this.isConnected = false;
      }
    }
  }

  /**
   * Get all connected devices
   */
  getConnectedDevices(): LovenseDevice[] {
    return Array.from(this.devices.values()).filter((d) => d.connected);
  }

  /**
   * Trigger vibration pattern
   */
  async triggerPattern(patternId: string, deviceId?: string): Promise<void> {
    const pattern = this.vibrationPatterns.get(patternId);
    if (!pattern) {
      throw new Error(`Pattern not found: ${patternId}`);
    }

    const devices = deviceId
      ? [this.devices.get(deviceId)].filter((d) => d && d.connected)
      : this.getConnectedDevices();

    if (devices.length === 0) {
      throw new Error('No connected devices');
    }

    // Clear any existing vibration
    if (this.currentVibration) {
      clearTimeout(this.currentVibration);
    }

    // Simulate vibration pattern
    this.simulateVibrationPattern(pattern, devices);
    this.emit('patternTriggered', { pattern, devices });
  }

  /**
   * Trigger vibration based on tip amount
   */
  async triggerTipVibration(tipAmount: number, deviceId?: string): Promise<void> {
    // Find matching tip trigger
    let trigger = this.tipTriggers.find((t) => t.tipAmount <= tipAmount);

    // If no exact match, use the highest available trigger below the tip amount
    if (!trigger) {
      trigger = this.tipTriggers[0];
    }

    try {
      await this.triggerPattern(trigger.pattern.id, deviceId);
      this.emit('tipVibrationTriggered', { tipAmount, trigger });
    } catch (error) {
      console.error('Failed to trigger tip vibration:', error);
    }
  }

  /**
   * Simulate vibration pattern (in production, would send to actual device)
   */
  private simulateVibrationPattern(pattern: VibrationPattern, devices: (LovenseDevice | undefined)[]): void {
    const stepDuration = pattern.duration / pattern.pattern.length;

    pattern.pattern.forEach((intensity, index) => {
      this.currentVibration = setTimeout(() => {
        devices.forEach((device) => {
          if (device) {
            this.emit('vibrationStep', { device, intensity, step: index });
          }
        });
      }, stepDuration * index);
    });

    // Clear vibration after pattern completes
    this.currentVibration = setTimeout(() => {
      devices.forEach((device) => {
        if (device) {
          this.emit('vibrationStep', { device, intensity: 0, step: pattern.pattern.length });
        }
      });
      this.currentVibration = null;
    }, pattern.duration);
  }

  /**
   * Stop all vibrations
   */
  stopVibration(): void {
    if (this.currentVibration) {
      clearTimeout(this.currentVibration);
      this.currentVibration = null;
    }

    this.getConnectedDevices().forEach((device) => {
      this.emit('vibrationStep', { device, intensity: 0 });
    });
  }

  /**
   * Get vibration patterns
   */
  getVibrationPatterns(): VibrationPattern[] {
    return Array.from(this.vibrationPatterns.values());
  }

  /**
   * Get tip triggers
   */
  getTipTriggers(): TipTrigger[] {
    return [...this.tipTriggers];
  }

  /**
   * Add custom vibration pattern
   */
  addCustomPattern(pattern: VibrationPattern): void {
    this.vibrationPatterns.set(pattern.id, pattern);
    this.emit('patternAdded', pattern);
  }

  /**
   * Update tip trigger
   */
  updateTipTrigger(tipAmount: number, patternId: string, duration: number, intensity: number): void {
    const pattern = this.vibrationPatterns.get(patternId);
    if (!pattern) {
      throw new Error(`Pattern not found: ${patternId}`);
    }

    const index = this.tipTriggers.findIndex((t) => t.tipAmount === tipAmount);
    if (index >= 0) {
      this.tipTriggers[index] = { tipAmount, pattern, duration, intensity };
    } else {
      this.tipTriggers.push({ tipAmount, pattern, duration, intensity });
    }

    this.tipTriggers.sort((a, b) => a.tipAmount - b.tipAmount);
    this.emit('tipTriggerUpdated', { tipAmount, pattern, duration, intensity });
  }

  /**
   * Check if Bluetooth is available
   */
  isBluetoothAvailable(): boolean {
    return 'bluetooth' in navigator;
  }

  /**
   * Check if any device is connected
   */
  isDeviceConnected(): boolean {
    return this.isConnected && this.getConnectedDevices().length > 0;
  }

  /**
   * Parse device type from device name
   */
  private parseDeviceType(name: string): LovenseDeviceType {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('lush')) return 'lush';
    if (lowerName.includes('nora')) return 'nora';
    if (lowerName.includes('edge')) return 'edge';
    if (lowerName.includes('hush')) return 'hush';
    if (lowerName.includes('domi')) return 'domi';
    if (lowerName.includes('ferri')) return 'ferri';
    return 'unknown';
  }

  /**
   * Register event listener
   */
  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  /**
   * Remove event listener
   */
  off(event: string, callback: Function): void {
    const listeners = this.listeners.get(event);
    if (listeners) {
      listeners.delete(callback);
    }
  }

  /**
   * Emit event
   */
  private emit(event: string, data?: any): void {
    const listeners = this.listeners.get(event);
    if (listeners) {
      listeners.forEach((callback) => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in listener for event "${event}":`, error);
        }
      });
    }
  }
}

// Singleton instance
let lovenseInstance: LovenseIntegration | null = null;

export function initializeLovense(): LovenseIntegration {
  if (!lovenseInstance) {
    lovenseInstance = new LovenseIntegration();
  }
  return lovenseInstance;
}

export function getLovenseInstance(): LovenseIntegration {
  if (!lovenseInstance) {
    lovenseInstance = new LovenseIntegration();
  }
  return lovenseInstance;
}
