import type {
  GetAgenticBucketVersioningRequest,
  GetAgenticBucketVersioningResult,
  PutAgenticBucketVersioningRequest,
  PutAgenticBucketVersioningResult,
} from '../models/agentic-bucket-versioning.js'
import {
  deserializeGetAgenticBucketVersioning,
  deserializePutAgenticBucketVersioning,
  serializeGetAgenticBucketVersioning,
  serializePutAgenticBucketVersioning,
} from '../transform/agentic-bucket-versioning.js'
import type { Command, OperationInput, OperationOutput } from '../../types.js'

/** Sets the versioning state of an agentic bucket. */
export class PutAgenticBucketVersioning
  implements Command<PutAgenticBucketVersioningRequest, PutAgenticBucketVersioningResult> {
  readonly opName = 'PutAgenticBucketVersioning'
  readonly input: PutAgenticBucketVersioningRequest

  constructor(input: PutAgenticBucketVersioningRequest) {
    this.input = input
  }

  serialize(input: PutAgenticBucketVersioningRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutAgenticBucketVersioning(input))
  }

  deserialize(output: OperationOutput): Promise<PutAgenticBucketVersioningResult> {
    return deserializePutAgenticBucketVersioning(output)
  }
}

/** Reads the versioning state of an agentic bucket. */
export class GetAgenticBucketVersioning
  implements Command<GetAgenticBucketVersioningRequest, GetAgenticBucketVersioningResult> {
  readonly opName = 'GetAgenticBucketVersioning'
  readonly input: GetAgenticBucketVersioningRequest

  constructor(input: GetAgenticBucketVersioningRequest) {
    this.input = input
  }

  serialize(input: GetAgenticBucketVersioningRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetAgenticBucketVersioning(input))
  }

  deserialize(output: OperationOutput): Promise<GetAgenticBucketVersioningResult> {
    return deserializeGetAgenticBucketVersioning(output)
  }
}
