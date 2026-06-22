/**
 * Modular expansion framework for dynamic module loading
 * Allows OS to grow without rewriting core code
 * Modules fail gracefully and never crash the OS
 */

export interface ModuleComponent {
  path: string;
  component: React.ComponentType<any>;
  priority?: number;
}

export interface ModuleRoute {
  path: string;
  component: React.ComponentType<any>;
  priority?: number;
}

export interface ModuleBehavior {
  name: string;
  handler: (context: any) => void;
  priority?: number;
}

export interface OSModule {
  name: string;
  version: string;
  enabled: boolean;
  components?: ModuleComponent[];
  routes?: ModuleRoute[];
  behaviors?: ModuleBehavior[];
  onLoad?: () => Promise<void>;
  onUnload?: () => Promise<void>;
}

class ModuleRegistry {
  private modules: Map<string, OSModule> = new Map();
  private loadedModules: Set<string> = new Set();
  private failedModules: Set<string> = new Set();

  /**
   * Register a module
   */
  registerModule(module: OSModule): void {
    try {
      if (this.modules.has(module.name)) {
        console.warn(`[ModuleRegistry] Module ${module.name} already registered`);
        return;
      }

      this.modules.set(module.name, module);
      console.log(`[ModuleRegistry] Registered module: ${module.name}`);
    } catch (error) {
      console.error(`[ModuleRegistry] Failed to register module ${module.name}:`, error);
      this.failedModules.add(module.name);
    }
  }

  /**
   * Load a module
   */
  async loadModule(moduleName: string): Promise<boolean> {
    try {
      const module = this.modules.get(moduleName);
      if (!module) {
        console.warn(`[ModuleRegistry] Module not found: ${moduleName}`);
        return false;
      }

      if (!module.enabled) {
        console.warn(`[ModuleRegistry] Module disabled: ${moduleName}`);
        return false;
      }

      if (this.loadedModules.has(moduleName)) {
        console.debug(`[ModuleRegistry] Module already loaded: ${moduleName}`);
        return true;
      }

      if (module.onLoad) {
        await module.onLoad();
      }

      this.loadedModules.add(moduleName);
      console.log(`[ModuleRegistry] Loaded module: ${moduleName}`);
      return true;
    } catch (error) {
      console.error(`[ModuleRegistry] Failed to load module ${moduleName}:`, error);
      this.failedModules.add(moduleName);
      return false;
    }
  }

  /**
   * Unload a module
   */
  async unloadModule(moduleName: string): Promise<boolean> {
    try {
      const module = this.modules.get(moduleName);
      if (!module) {
        return false;
      }

      if (module.onUnload) {
        await module.onUnload();
      }

      this.loadedModules.delete(moduleName);
      console.log(`[ModuleRegistry] Unloaded module: ${moduleName}`);
      return true;
    } catch (error) {
      console.error(`[ModuleRegistry] Failed to unload module ${moduleName}:`, error);
      return false;
    }
  }

  /**
   * Enable/disable a module
   */
  setModuleEnabled(moduleName: string, enabled: boolean): void {
    const module = this.modules.get(moduleName);
    if (module) {
      module.enabled = enabled;
      console.log(`[ModuleRegistry] Module ${moduleName} ${enabled ? "enabled" : "disabled"}`);
    }
  }

  /**
   * Get all registered modules
   */
  getModules(): OSModule[] {
    return Array.from(this.modules.values());
  }

  /**
   * Get loaded modules
   */
  getLoadedModules(): string[] {
    const result: string[] = [];
    this.loadedModules.forEach((m) => result.push(m));
    return result;
  }

  /**
   * Get failed modules
   */
  getFailedModules(): string[] {
    const result: string[] = [];
    this.failedModules.forEach((m) => result.push(m));
    return result;
  }

  /**
   * Get module by name
   */
  getModule(moduleName: string): OSModule | undefined {
    return this.modules.get(moduleName);
  }

  /**
   * Get all routes from loaded modules
   */
  getRoutes(): ModuleRoute[] {
    const routes: ModuleRoute[] = [];
    this.loadedModules.forEach((moduleName) => {
      const module = this.modules.get(moduleName);
      if (module?.routes) {
        routes.push(...module.routes);
      }
    });
    return routes.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  }

  /**
   * Get all components from loaded modules
   */
  getComponents(): ModuleComponent[] {
    const components: ModuleComponent[] = [];
    this.loadedModules.forEach((moduleName) => {
      const module = this.modules.get(moduleName);
      if (module?.components) {
        components.push(...module.components);
      }
    });
    return components.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  }

  /**
   * Get all behaviors from loaded modules
   */
  getBehaviors(): ModuleBehavior[] {
    const behaviors: ModuleBehavior[] = [];
    this.loadedModules.forEach((moduleName) => {
      const module = this.modules.get(moduleName);
      if (module?.behaviors) {
        behaviors.push(...module.behaviors);
      }
    });
    return behaviors.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  }
}

// Singleton instance
const registry = new ModuleRegistry();

export function getModuleRegistry(): ModuleRegistry {
  return registry;
}
