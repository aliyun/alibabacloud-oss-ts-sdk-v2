import type {
  DeleteAgenticBucketEncryptionRequest,
  DeleteAgenticBucketEncryptionResult,
  GetAgenticBucketEncryptionRequest,
  GetAgenticBucketEncryptionResult,
  PutAgenticBucketEncryptionRequest,
  PutAgenticBucketEncryptionResult,
} from '../models/agentic-bucket-encryption.js'
import {
  deserializeDeleteAgenticBucketEncryption,
  deserializeGetAgenticBucketEncryption,
  deserializePutAgenticBucketEncryption,
  serializeDeleteAgenticBucketEncryption,
  serializeGetAgenticBucketEncryption,
  serializePutAgenticBucketEncryption,
} from '../transform/agentic-bucket-encryption.js'
import type { Command, OperationInput, OperationOutput } from '../../types.js'

/** Sets the server-side encryption rule of an agentic bucket. */
export class PutAgenticBucketEncryption
  implements Command<PutAgenticBucketEncryptionRequest, PutAgenticBucketEncryptionResult> {
  readonly opName = 'PutAgenticBucketEncryption'
  readonly input: PutAgenticBucketEncryptionRequest

  constructor(input: PutAgenticBucketEncryptionRequest) {
    this.input = input
  }

  serialize(input: PutAgenticBucketEncryptionRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutAgenticBucketEncryption(input))
  }

  deserialize(output: OperationOutput): Promise<PutAgenticBucketEncryptionResult> {
    return deserializePutAgenticBucketEncryption(output)
  }
}

/** Reads the server-side encryption rule of an agentic bucket. */
export class GetAgenticBucketEncryption
  implements Command<GetAgenticBucketEncryptionRequest, GetAgenticBucketEncryptionResult> {
  readonly opName = 'GetAgenticBucketEncryption'
  readonly input: GetAgenticBucketEncryptionRequest

  constructor(input: GetAgenticBucketEncryptionRequest) {
    this.input = input
  }

  serialize(input: GetAgenticBucketEncryptionRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetAgenticBucketEncryption(input))
  }

  deserialize(output: OperationOutput): Promise<GetAgenticBucketEncryptionResult> {
    return deserializeGetAgenticBucketEncryption(output)
  }
}

/** Deletes the server-side encryption rule of an agentic bucket. */
export class DeleteAgenticBucketEncryption
  implements Command<DeleteAgenticBucketEncryptionRequest, DeleteAgenticBucketEncryptionResult> {
  readonly opName = 'DeleteAgenticBucketEncryption'
  readonly input: DeleteAgenticBucketEncryptionRequest

  constructor(input: DeleteAgenticBucketEncryptionRequest) {
    this.input = input
  }

  serialize(input: DeleteAgenticBucketEncryptionRequest): Promise<OperationInput> {
    return Promise.resolve(serializeDeleteAgenticBucketEncryption(input))
  }

  deserialize(output: OperationOutput): Promise<DeleteAgenticBucketEncryptionResult> {
    return deserializeDeleteAgenticBucketEncryption(output)
  }
}
