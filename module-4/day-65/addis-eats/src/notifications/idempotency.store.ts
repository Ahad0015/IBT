import { Injectable } from '@nestjs/common';

@Injectable()
export class IdempotencyStore {
  private readonly keys = new Set<string>();

  /** true the first time a key is claimed, false for every later call */
  claim(key: string): boolean {
    if (this.keys.has(key)) return false;
    this.keys.add(key);
    return true;
  }

  release(key: string): void {
    this.keys.delete(key);
  }
}