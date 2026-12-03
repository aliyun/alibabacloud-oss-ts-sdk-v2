import type {
  DeleteBucketLoggingRequest,
  DeleteBucketLoggingResult,
  GetBucketLoggingRequest,
  GetBucketLoggingResult,
  PutBucketLoggingRequest,
  PutBucketLoggingResult,
} from '../models/bucket-logging.js'
import {
  deserializeDeleteBucketLogging,
  deserializeGetBucketLogging,
  deserializePutBucketLogging,
  serializeDeleteBucketLogging,
  serializeGetBucketLogging,
  serializePutBucketLogging,
} from '../transform/bucket-logging.js'
import type { Command, OperationInput, OperationOutput } from '../types.js'

/** Enables access logging for a bucket. */
export class PutBucketLogging implements Command<PutBucketLoggingRequest, PutBucketLoggingResult> {
  readonly opName = 'PutBucketLogging'
  readonly input: PutBucketLoggingRequest

  constructor(input: PutBucketLoggingRequest) {
    this.input = input
  }

  serialize(input: PutBucketLoggingRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutBucketLogging(input))
  }

  deserialize(output: OperationOutput): Promise<PutBucketLoggingResult> {
    return deserializePutBucketLogging(output)
  }
}

/** Reads the access logging configuration of a bucket. */
export class GetBucketLogging implements Command<GetBucketLoggingRequest, GetBucketLoggingResult> {
  readonly opName = 'GetBucketLogging'
  readonly input: GetBucketLoggingRequest

  constructor(input: GetBucketLoggingRequest) {
    this.input = input
  }

  serialize(input: GetBucketLoggingRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetBucketLogging(input))
  }

  deserialize(output: OperationOutput): Promise<GetBucketLoggingResult> {
    return deserializeGetBucketLogging(output)
  }
}

/** Disables access logging for a bucket. */
export class DeleteBucketLogging implements Command<DeleteBucketLoggingRequest, DeleteBucketLoggingResult> {
  readonly opName = 'DeleteBucketLogging'
  readonly input: DeleteBucketLoggingRequest

  constructor(input: DeleteBucketLoggingRequest) {
    this.input = input
  }

  serialize(input: DeleteBucketLoggingRequest): Promise<OperationInput> {
    return Promise.resolve(serializeDeleteBucketLogging(input))
  }

  deserialize(output: OperationOutput): Promise<DeleteBucketLoggingResult> {
    return deserializeDeleteBucketLogging(output)
  }
}
