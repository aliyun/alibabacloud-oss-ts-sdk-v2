import type {
  DeleteBucketEncryptionRequest,
  DeleteBucketEncryptionResult,
  GetBucketEncryptionRequest,
  GetBucketEncryptionResult,
  PutBucketEncryptionRequest,
  PutBucketEncryptionResult,
} from '../models/bucket-encryption.js'
import {
  deserializeDeleteBucketEncryption,
  deserializeGetBucketEncryption,
  deserializePutBucketEncryption,
  serializeDeleteBucketEncryption,
  serializeGetBucketEncryption,
  serializePutBucketEncryption,
} from '../transform/bucket-encryption.js'
import type { Command, OperationInput, OperationOutput } from '../types.js'

/** Configures encryption rules for a bucket. */
export class PutBucketEncryption implements Command<PutBucketEncryptionRequest, PutBucketEncryptionResult> {
  readonly opName = 'PutBucketEncryption'
  readonly input: PutBucketEncryptionRequest

  constructor(input: PutBucketEncryptionRequest) {
    this.input = input
  }

  serialize(input: PutBucketEncryptionRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutBucketEncryption(input))
  }

  deserialize(output: OperationOutput): Promise<PutBucketEncryptionResult> {
    return deserializePutBucketEncryption(output)
  }
}

/** Reads the encryption rules configured for a bucket. */
export class GetBucketEncryption implements Command<GetBucketEncryptionRequest, GetBucketEncryptionResult> {
  readonly opName = 'GetBucketEncryption'
  readonly input: GetBucketEncryptionRequest

  constructor(input: GetBucketEncryptionRequest) {
    this.input = input
  }

  serialize(input: GetBucketEncryptionRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetBucketEncryption(input))
  }

  deserialize(output: OperationOutput): Promise<GetBucketEncryptionResult> {
    return deserializeGetBucketEncryption(output)
  }
}

/** Deletes the encryption rules configured for a bucket. */
export class DeleteBucketEncryption
  implements Command<DeleteBucketEncryptionRequest, DeleteBucketEncryptionResult> {
  readonly opName = 'DeleteBucketEncryption'
  readonly input: DeleteBucketEncryptionRequest

  constructor(input: DeleteBucketEncryptionRequest) {
    this.input = input
  }

  serialize(input: DeleteBucketEncryptionRequest): Promise<OperationInput> {
    return Promise.resolve(serializeDeleteBucketEncryption(input))
  }

  deserialize(output: OperationOutput): Promise<DeleteBucketEncryptionResult> {
    return deserializeDeleteBucketEncryption(output)
  }
}
