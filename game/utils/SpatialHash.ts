export class SpatialHash<T extends { x: number; y: number; active: boolean }> {
  private cellSize: number;
  private cells = new Map<string, T[]>();

  constructor(cellSize = 64) {
    this.cellSize = cellSize;
  }

  clear() {
    this.cells.clear();
  }

  private key(x: number, y: number) {
    return `${Math.floor(x / this.cellSize)},${Math.floor(y / this.cellSize)}`;
  }

  insert(item: T) {
    if (!item.active) return;
    const k = this.key(item.x, item.y);
    const cell = this.cells.get(k);
    if (cell) cell.push(item);
    else this.cells.set(k, [item]);
  }

  query(x: number, y: number, radius: number, out: T[] = []): T[] {
    out.length = 0;
    const r = Math.ceil(radius / this.cellSize);
    const cx = Math.floor(x / this.cellSize);
    const cy = Math.floor(y / this.cellSize);
    for (let ix = cx - r; ix <= cx + r; ix++) {
      for (let iy = cy - r; iy <= cy + r; iy++) {
        const cell = this.cells.get(`${ix},${iy}`);
        if (!cell) continue;
        for (const item of cell) {
          if (item.active) out.push(item);
        }
      }
    }
    return out;
  }
}

export class SeededRng {
  private state: number;
  constructor(seed: number) {
    this.state = seed >>> 0 || 1;
  }
  next(): number {
    this.state = (Math.imul(1664525, this.state) + 1013904223) >>> 0;
    return this.state / 0x100000000;
  }
  range(min: number, max: number) {
    return min + this.next() * (max - min);
  }
  int(min: number, max: number) {
    return Math.floor(this.range(min, max + 1));
  }
}
