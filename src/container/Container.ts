type Factory<T> = () => T;
type ServiceIdentifier = string | symbol;

class Container {
  private services = new Map<ServiceIdentifier, any>();
  private factories = new Map<ServiceIdentifier, Factory<any>>();
  private singletons = new Map<ServiceIdentifier, any>();

  register<T>(identifier: ServiceIdentifier, factory: Factory<T>): void {
    this.factories.set(identifier, factory);
  }

  registerInstance<T>(identifier: ServiceIdentifier, instance: T): void {
    this.services.set(identifier, instance);
  }

  get<T>(identifier: ServiceIdentifier): T {
    if (this.services.has(identifier)) {
      return this.services.get(identifier) as T;
    }

    if (this.factories.has(identifier)) {
      if (!this.singletons.has(identifier)) {
        const factory = this.factories.get(identifier)!;
        const instance = factory();
        this.singletons.set(identifier, instance);
      }
      return this.singletons.get(identifier) as T;
    }

    throw new Error(`Service ${String(identifier)} not found`);
  }

  has(identifier: ServiceIdentifier): boolean {
    return this.services.has(identifier) || this.factories.has(identifier);
  }

  clear(): void {
    this.services.clear();
    this.factories.clear();
    this.singletons.clear();
  }
}

export const container = new Container();

export const SERVICE_IDS = {
  StudentRepository: Symbol('StudentRepository'),
  StudentService: Symbol('StudentService'),
  BackupService: Symbol('BackupService'),
  Logger: Symbol('Logger')
} as const;

