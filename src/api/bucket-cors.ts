import type {
  DeleteBucketCorsRequest,
  DeleteBucketCorsResult,
  GetBucketCorsRequest,
  GetBucketCorsResult,
  PutBucketCorsRequest,
  PutBucketCorsResult,
} from '../models/bucket-cors.js'
import {
  deserializeDeleteBucketCors,
  deserializeGetBucketCors,
  deserializePutBucketCors,
  serializeDeleteBucketCors,
  serializeGetBucketCors,
  serializePutBucketCors,
} from '../transform/bucket-cors.js'
import type { Command, OperationInput, OperationOutput } from '../types.js'

/** Configures the cross-origin resource sharing (CORS) rules of a bucket. */
export class PutBucketCors implements Command<PutBucketCorsRequest, PutBucketCorsResult> {
  readonly opName = 'PutBucketCors'
  readonly input: PutBucketCorsRequest

  constructor(input: PutBucketCorsRequest) {
    this.input = input
  }

  serialize(input: PutBucketCorsRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutBucketCors(input))
  }

  deserialize(output: OperationOutput): Promise<PutBucketCorsResult> {
    return deserializePutBucketCors(output)
  }
}

/** Reads the cross-origin resource sharing (CORS) rules of a bucket. */
export class GetBucketCors implements Command<GetBucketCorsRequest, GetBucketCorsResult> {
  readonly opName = 'GetBucketCors'
  readonly input: GetBucketCorsRequest

  constructor(input: GetBucketCorsRequest) {
    this.input = input
  }

  serialize(input: GetBucketCorsRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetBucketCors(input))
  }

  deserialize(output: OperationOutput): Promise<GetBucketCorsResult> {
    return deserializeGetBucketCors(output)
  }
}

/** Deletes all cross-origin resource sharing (CORS) rules of a bucket. */
export class DeleteBucketCors implements Command<DeleteBucketCorsRequest, DeleteBucketCorsResult> {
  readonly opName = 'DeleteBucketCors'
  readonly input: DeleteBucketCorsRequest

  constructor(input: DeleteBucketCorsRequest) {
    this.input = input
  }

  serialize(input: DeleteBucketCorsRequest): Promise<OperationInput> {
    return Promise.resolve(serializeDeleteBucketCors(input))
  }

  deserialize(output: OperationOutput): Promise<DeleteBucketCorsResult> {
    return deserializeDeleteBucketCors(output)
  }
}
