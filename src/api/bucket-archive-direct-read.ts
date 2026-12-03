import type {
  GetBucketArchiveDirectReadRequest,
  GetBucketArchiveDirectReadResult,
  PutBucketArchiveDirectReadRequest,
  PutBucketArchiveDirectReadResult,
} from '../models/bucket-archive-direct-read.js'
import {
  deserializeGetBucketArchiveDirectRead,
  deserializePutBucketArchiveDirectRead,
  serializeGetBucketArchiveDirectRead,
  serializePutBucketArchiveDirectRead,
} from '../transform/bucket-archive-direct-read.js'
import type { Command, OperationInput, OperationOutput } from '../types.js'

/** Enables or disables real-time access of Archive objects for a bucket. */
export class PutBucketArchiveDirectRead
  implements Command<PutBucketArchiveDirectReadRequest, PutBucketArchiveDirectReadResult> {
  readonly opName = 'PutBucketArchiveDirectRead'
  readonly input: PutBucketArchiveDirectReadRequest

  constructor(input: PutBucketArchiveDirectReadRequest) {
    this.input = input
  }

  serialize(input: PutBucketArchiveDirectReadRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutBucketArchiveDirectRead(input))
  }

  deserialize(output: OperationOutput): Promise<PutBucketArchiveDirectReadResult> {
    return deserializePutBucketArchiveDirectRead(output)
  }
}

/** Queries whether real-time access of Archive objects is enabled for a bucket. */
export class GetBucketArchiveDirectRead
  implements Command<GetBucketArchiveDirectReadRequest, GetBucketArchiveDirectReadResult> {
  readonly opName = 'GetBucketArchiveDirectRead'
  readonly input: GetBucketArchiveDirectReadRequest

  constructor(input: GetBucketArchiveDirectReadRequest) {
    this.input = input
  }

  serialize(input: GetBucketArchiveDirectReadRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetBucketArchiveDirectRead(input))
  }

  deserialize(output: OperationOutput): Promise<GetBucketArchiveDirectReadResult> {
    return deserializeGetBucketArchiveDirectRead(output)
  }
}
