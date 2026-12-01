import type {
  CreateAgenticBucketRequest,
  CreateAgenticBucketResult,
  DeleteAgenticBucketRequest,
  DeleteAgenticBucketResult,
  GetAgenticBucketRequest,
  GetAgenticBucketResult,
  ListAgenticBucketsRequest,
  ListAgenticBucketsResult,
  PutAgenticBucketStatusRequest,
  PutAgenticBucketStatusResult,
} from '../models/agentic-bucket.js'
import {
  deserializeCreateAgenticBucket,
  deserializeDeleteAgenticBucket,
  deserializeGetAgenticBucket,
  deserializeListAgenticBuckets,
  deserializePutAgenticBucketStatus,
  serializeCreateAgenticBucket,
  serializeDeleteAgenticBucket,
  serializeGetAgenticBucket,
  serializeListAgenticBuckets,
  serializePutAgenticBucketStatus,
} from '../transform/agentic-bucket.js'
import type { Command, OperationInput, OperationOutput } from '../../types.js'

/** Creates an agentic bucket. Send it through an agentic bucket client. */
export class CreateAgenticBucket implements Command<CreateAgenticBucketRequest, CreateAgenticBucketResult> {
  readonly opName = 'CreateAgenticBucket'
  readonly input: CreateAgenticBucketRequest

  constructor(input: CreateAgenticBucketRequest) {
    this.input = input
  }

  serialize(input: CreateAgenticBucketRequest): Promise<OperationInput> {
    return Promise.resolve(serializeCreateAgenticBucket(input))
  }

  deserialize(output: OperationOutput): Promise<CreateAgenticBucketResult> {
    return deserializeCreateAgenticBucket(output)
  }
}

/** Deletes an agentic bucket. */
export class DeleteAgenticBucket implements Command<DeleteAgenticBucketRequest, DeleteAgenticBucketResult> {
  readonly opName = 'DeleteAgenticBucket'
  readonly input: DeleteAgenticBucketRequest

  constructor(input: DeleteAgenticBucketRequest) {
    this.input = input
  }

  serialize(input: DeleteAgenticBucketRequest): Promise<OperationInput> {
    return Promise.resolve(serializeDeleteAgenticBucket(input))
  }

  deserialize(output: OperationOutput): Promise<DeleteAgenticBucketResult> {
    return deserializeDeleteAgenticBucket(output)
  }
}

/** Reads the information about an agentic bucket. */
export class GetAgenticBucket implements Command<GetAgenticBucketRequest, GetAgenticBucketResult> {
  readonly opName = 'GetAgenticBucket'
  readonly input: GetAgenticBucketRequest

  constructor(input: GetAgenticBucketRequest) {
    this.input = input
  }

  serialize(input: GetAgenticBucketRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetAgenticBucket(input))
  }

  deserialize(output: OperationOutput): Promise<GetAgenticBucketResult> {
    return deserializeGetAgenticBucket(output)
  }
}

/** Sets the status of an agentic bucket. */
export class PutAgenticBucketStatus implements Command<PutAgenticBucketStatusRequest, PutAgenticBucketStatusResult> {
  readonly opName = 'PutAgenticBucketStatus'
  readonly input: PutAgenticBucketStatusRequest

  constructor(input: PutAgenticBucketStatusRequest) {
    this.input = input
  }

  serialize(input: PutAgenticBucketStatusRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutAgenticBucketStatus(input))
  }

  deserialize(output: OperationOutput): Promise<PutAgenticBucketStatusResult> {
    return deserializePutAgenticBucketStatus(output)
  }
}

/** Lists the agentic buckets owned by the current account. Send it through an agentic bucket client. */
export class ListAgenticBuckets implements Command<ListAgenticBucketsRequest, ListAgenticBucketsResult> {
  readonly opName = 'ListAgenticBuckets'
  readonly input: ListAgenticBucketsRequest

  constructor(input: ListAgenticBucketsRequest) {
    this.input = input
  }

  serialize(input: ListAgenticBucketsRequest): Promise<OperationInput> {
    return Promise.resolve(serializeListAgenticBuckets(input))
  }

  deserialize(output: OperationOutput): Promise<ListAgenticBucketsResult> {
    return deserializeListAgenticBuckets(output)
  }
}
