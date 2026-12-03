import type {
  DeleteBucketStorageQuotaRequest,
  DeleteBucketStorageQuotaResult,
  GetBucketStorageQuotaRequest,
  GetBucketStorageQuotaResult,
  PutBucketStorageQuotaRequest,
  PutBucketStorageQuotaResult,
} from '../models/bucket-storage-quota.js'
import {
  deserializeDeleteBucketStorageQuota,
  deserializeGetBucketStorageQuota,
  deserializePutBucketStorageQuota,
  serializeDeleteBucketStorageQuota,
  serializeGetBucketStorageQuota,
  serializePutBucketStorageQuota,
} from '../transform/bucket-storage-quota.js'
import type { Command, OperationInput, OperationOutput } from '../types.js'

/** Configures the storage quota of a bucket. */
export class PutBucketStorageQuota
  implements Command<PutBucketStorageQuotaRequest, PutBucketStorageQuotaResult> {
  readonly opName = 'PutBucketStorageQuota'
  readonly input: PutBucketStorageQuotaRequest

  constructor(input: PutBucketStorageQuotaRequest) {
    this.input = input
  }

  serialize(input: PutBucketStorageQuotaRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutBucketStorageQuota(input))
  }

  deserialize(output: OperationOutput): Promise<PutBucketStorageQuotaResult> {
    return deserializePutBucketStorageQuota(output)
  }
}

/** Queries the storage quota of a bucket. */
export class GetBucketStorageQuota
  implements Command<GetBucketStorageQuotaRequest, GetBucketStorageQuotaResult> {
  readonly opName = 'GetBucketStorageQuota'
  readonly input: GetBucketStorageQuotaRequest

  constructor(input: GetBucketStorageQuotaRequest) {
    this.input = input
  }

  serialize(input: GetBucketStorageQuotaRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetBucketStorageQuota(input))
  }

  deserialize(output: OperationOutput): Promise<GetBucketStorageQuotaResult> {
    return deserializeGetBucketStorageQuota(output)
  }
}

/** Deletes the storage quota configuration of a bucket. */
export class DeleteBucketStorageQuota
  implements Command<DeleteBucketStorageQuotaRequest, DeleteBucketStorageQuotaResult> {
  readonly opName = 'DeleteBucketStorageQuota'
  readonly input: DeleteBucketStorageQuotaRequest

  constructor(input: DeleteBucketStorageQuotaRequest) {
    this.input = input
  }

  serialize(input: DeleteBucketStorageQuotaRequest): Promise<OperationInput> {
    return Promise.resolve(serializeDeleteBucketStorageQuota(input))
  }

  deserialize(output: OperationOutput): Promise<DeleteBucketStorageQuotaResult> {
    return deserializeDeleteBucketStorageQuota(output)
  }
}
