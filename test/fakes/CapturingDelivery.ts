import type { Delivery, DigestMessage, FailureNote } from '../../src/delivery/Delivery';

/** Records what would have been sent. Set `failWith` to simulate a delivery error. */
export class CapturingDelivery implements Delivery {
  readonly digests: DigestMessage[] = [];
  readonly failures: FailureNote[] = [];
  /** The weeks whose failure note it was told to clear. */
  readonly cleared: string[] = [];
  failWith: Error | undefined;

  constructor(readonly id: Delivery['id'] = 'markdown') {}

  sendDigest(message: DigestMessage): Promise<void> {
    if (this.failWith) return Promise.reject(this.failWith);
    this.digests.push(message);
    return Promise.resolve();
  }

  clearFailure(weekId: string): Promise<void> {
    this.cleared.push(weekId);
    return Promise.resolve();
  }

  sendFailure(note: FailureNote): Promise<void> {
    this.failures.push(note);
    return Promise.resolve();
  }
}

/** The deliveries as CapturingDelivery, checked one by one instead of cast. */
export function capturing(deliveries: readonly unknown[]): CapturingDelivery[] {
  return deliveries.map((delivery) => {
    if (!(delivery instanceof CapturingDelivery)) {
      throw new TypeError('expected every delivery to be a CapturingDelivery');
    }
    return delivery;
  });
}
