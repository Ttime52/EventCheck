// Process-local application clock. Tests install a clock in their isolated worker.
let provider: () => Date = () => new Date();

export function now() { return provider(); }
export function setNowProvider(next: () => Date) { provider = next; }
