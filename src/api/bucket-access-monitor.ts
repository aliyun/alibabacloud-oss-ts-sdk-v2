import type {
  GetBucketAccessMonitorRequest,
  GetBucketAccessMonitorResult,
  PutBucketAccessMonitorRequest,
  PutBucketAccessMonitorResult,
} from '../models/bucket-access-monitor.js'
import {
  deserializeGetBucketAccessMonitor,
  deserializePutBucketAccessMonitor,
  serializeGetBucketAccessMonitor,
  serializePutBucketAccessMonitor,
} from '../transform/bucket-access-monitor.js'
import type { Command, OperationInput, OperationOutput } from '../types.js'

/** Modifies the access tracking status of a bucket. */
export class PutBucketAccessMonitor
  implements Command<PutBucketAccessMonitorRequest, PutBucketAccessMonitorResult> {
  readonly opName = 'PutBucketAccessMonitor'
  readonly input: PutBucketAccessMonitorRequest

  constructor(input: PutBucketAccessMonitorRequest) {
    this.input = input
  }

  serialize(input: PutBucketAccessMonitorRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutBucketAccessMonitor(input))
  }

  deserialize(output: OperationOutput): Promise<PutBucketAccessMonitorResult> {
    return deserializePutBucketAccessMonitor(output)
  }
}

/** Queries the access tracking status of a bucket. */
export class GetBucketAccessMonitor
  implements Command<GetBucketAccessMonitorRequest, GetBucketAccessMonitorResult> {
  readonly opName = 'GetBucketAccessMonitor'
  readonly input: GetBucketAccessMonitorRequest

  constructor(input: GetBucketAccessMonitorRequest) {
    this.input = input
  }

  serialize(input: GetBucketAccessMonitorRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetBucketAccessMonitor(input))
  }

  deserialize(output: OperationOutput): Promise<GetBucketAccessMonitorResult> {
    return deserializeGetBucketAccessMonitor(output)
  }
}
