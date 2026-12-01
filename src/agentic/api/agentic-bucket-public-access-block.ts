import type {
  DeleteAgenticBucketPublicAccessBlockRequest,
  DeleteAgenticBucketPublicAccessBlockResult,
  GetAgenticBucketPublicAccessBlockRequest,
  GetAgenticBucketPublicAccessBlockResult,
  PutAgenticBucketPublicAccessBlockRequest,
  PutAgenticBucketPublicAccessBlockResult,
} from '../models/agentic-bucket-public-access-block.js'
import {
  deserializeDeleteAgenticBucketPublicAccessBlock,
  deserializeGetAgenticBucketPublicAccessBlock,
  deserializePutAgenticBucketPublicAccessBlock,
  serializeDeleteAgenticBucketPublicAccessBlock,
  serializeGetAgenticBucketPublicAccessBlock,
  serializePutAgenticBucketPublicAccessBlock,
} from '../transform/agentic-bucket-public-access-block.js'
import type { Command, OperationInput, OperationOutput } from '../../types.js'

/** Sets the Block Public Access configuration of an agentic bucket. */
export class PutAgenticBucketPublicAccessBlock
  implements Command<PutAgenticBucketPublicAccessBlockRequest, PutAgenticBucketPublicAccessBlockResult> {
  readonly opName = 'PutAgenticBucketPublicAccessBlock'
  readonly input: PutAgenticBucketPublicAccessBlockRequest

  constructor(input: PutAgenticBucketPublicAccessBlockRequest) {
    this.input = input
  }

  serialize(input: PutAgenticBucketPublicAccessBlockRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutAgenticBucketPublicAccessBlock(input))
  }

  deserialize(output: OperationOutput): Promise<PutAgenticBucketPublicAccessBlockResult> {
    return deserializePutAgenticBucketPublicAccessBlock(output)
  }
}

/** Reads the Block Public Access configuration of an agentic bucket. */
export class GetAgenticBucketPublicAccessBlock
  implements Command<GetAgenticBucketPublicAccessBlockRequest, GetAgenticBucketPublicAccessBlockResult> {
  readonly opName = 'GetAgenticBucketPublicAccessBlock'
  readonly input: GetAgenticBucketPublicAccessBlockRequest

  constructor(input: GetAgenticBucketPublicAccessBlockRequest) {
    this.input = input
  }

  serialize(input: GetAgenticBucketPublicAccessBlockRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetAgenticBucketPublicAccessBlock(input))
  }

  deserialize(output: OperationOutput): Promise<GetAgenticBucketPublicAccessBlockResult> {
    return deserializeGetAgenticBucketPublicAccessBlock(output)
  }
}

/** Deletes the Block Public Access configuration of an agentic bucket. */
export class DeleteAgenticBucketPublicAccessBlock
  implements Command<DeleteAgenticBucketPublicAccessBlockRequest, DeleteAgenticBucketPublicAccessBlockResult> {
  readonly opName = 'DeleteAgenticBucketPublicAccessBlock'
  readonly input: DeleteAgenticBucketPublicAccessBlockRequest

  constructor(input: DeleteAgenticBucketPublicAccessBlockRequest) {
    this.input = input
  }

  serialize(input: DeleteAgenticBucketPublicAccessBlockRequest): Promise<OperationInput> {
    return Promise.resolve(serializeDeleteAgenticBucketPublicAccessBlock(input))
  }

  deserialize(output: OperationOutput): Promise<DeleteAgenticBucketPublicAccessBlockResult> {
    return deserializeDeleteAgenticBucketPublicAccessBlock(output)
  }
}
