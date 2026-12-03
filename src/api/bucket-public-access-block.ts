import type {
  DeleteBucketPublicAccessBlockRequest,
  DeleteBucketPublicAccessBlockResult,
  GetBucketPublicAccessBlockRequest,
  GetBucketPublicAccessBlockResult,
  PutBucketPublicAccessBlockRequest,
  PutBucketPublicAccessBlockResult,
} from '../models/bucket-public-access-block.js'
import {
  deserializeDeleteBucketPublicAccessBlock,
  deserializeGetBucketPublicAccessBlock,
  deserializePutBucketPublicAccessBlock,
  serializeDeleteBucketPublicAccessBlock,
  serializeGetBucketPublicAccessBlock,
  serializePutBucketPublicAccessBlock,
} from '../transform/bucket-public-access-block.js'
import type { Command, OperationInput, OperationOutput } from '../types.js'

/** Enables or disables Block Public Access for a bucket. */
export class PutBucketPublicAccessBlock
  implements Command<PutBucketPublicAccessBlockRequest, PutBucketPublicAccessBlockResult> {
  readonly opName = 'PutBucketPublicAccessBlock'
  readonly input: PutBucketPublicAccessBlockRequest

  constructor(input: PutBucketPublicAccessBlockRequest) {
    this.input = input
  }

  serialize(input: PutBucketPublicAccessBlockRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutBucketPublicAccessBlock(input))
  }

  deserialize(output: OperationOutput): Promise<PutBucketPublicAccessBlockResult> {
    return deserializePutBucketPublicAccessBlock(output)
  }
}

/** Reads the Block Public Access configuration of a bucket. */
export class GetBucketPublicAccessBlock
  implements Command<GetBucketPublicAccessBlockRequest, GetBucketPublicAccessBlockResult> {
  readonly opName = 'GetBucketPublicAccessBlock'
  readonly input: GetBucketPublicAccessBlockRequest

  constructor(input: GetBucketPublicAccessBlockRequest) {
    this.input = input
  }

  serialize(input: GetBucketPublicAccessBlockRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetBucketPublicAccessBlock(input))
  }

  deserialize(output: OperationOutput): Promise<GetBucketPublicAccessBlockResult> {
    return deserializeGetBucketPublicAccessBlock(output)
  }
}

/** Deletes the Block Public Access configuration of a bucket. */
export class DeleteBucketPublicAccessBlock
  implements Command<DeleteBucketPublicAccessBlockRequest, DeleteBucketPublicAccessBlockResult> {
  readonly opName = 'DeleteBucketPublicAccessBlock'
  readonly input: DeleteBucketPublicAccessBlockRequest

  constructor(input: DeleteBucketPublicAccessBlockRequest) {
    this.input = input
  }

  serialize(input: DeleteBucketPublicAccessBlockRequest): Promise<OperationInput> {
    return Promise.resolve(serializeDeleteBucketPublicAccessBlock(input))
  }

  deserialize(output: OperationOutput): Promise<DeleteBucketPublicAccessBlockResult> {
    return deserializeDeleteBucketPublicAccessBlock(output)
  }
}
