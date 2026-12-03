import type {
  GetBucketTransferAccelerationRequest,
  GetBucketTransferAccelerationResult,
  PutBucketTransferAccelerationRequest,
  PutBucketTransferAccelerationResult,
} from '../models/bucket-transfer-acceleration.js'
import {
  deserializeGetBucketTransferAcceleration,
  deserializePutBucketTransferAcceleration,
  serializeGetBucketTransferAcceleration,
  serializePutBucketTransferAcceleration,
} from '../transform/bucket-transfer-acceleration.js'
import type { Command, OperationInput, OperationOutput } from '../types.js'

/** Configures transfer acceleration for a bucket. */
export class PutBucketTransferAcceleration
  implements Command<PutBucketTransferAccelerationRequest, PutBucketTransferAccelerationResult> {
  readonly opName = 'PutBucketTransferAcceleration'
  readonly input: PutBucketTransferAccelerationRequest

  constructor(input: PutBucketTransferAccelerationRequest) {
    this.input = input
  }

  serialize(input: PutBucketTransferAccelerationRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutBucketTransferAcceleration(input))
  }

  deserialize(output: OperationOutput): Promise<PutBucketTransferAccelerationResult> {
    return deserializePutBucketTransferAcceleration(output)
  }
}

/** Queries the transfer acceleration configuration of a bucket. */
export class GetBucketTransferAcceleration
  implements Command<GetBucketTransferAccelerationRequest, GetBucketTransferAccelerationResult> {
  readonly opName = 'GetBucketTransferAcceleration'
  readonly input: GetBucketTransferAccelerationRequest

  constructor(input: GetBucketTransferAccelerationRequest) {
    this.input = input
  }

  serialize(input: GetBucketTransferAccelerationRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetBucketTransferAcceleration(input))
  }

  deserialize(output: OperationOutput): Promise<GetBucketTransferAccelerationResult> {
    return deserializeGetBucketTransferAcceleration(output)
  }
}
