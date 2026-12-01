import type {
  DeleteAgenticBucketStorageQuotaRequest,
  DeleteAgenticBucketStorageQuotaResult,
  GetAgenticBucketStorageQuotaRequest,
  GetAgenticBucketStorageQuotaResult,
  PutAgenticBucketStorageQuotaRequest,
  PutAgenticBucketStorageQuotaResult,
} from '../models/agentic-bucket-quota.js'
import {
  deserializeDeleteAgenticBucketStorageQuota,
  deserializeGetAgenticBucketStorageQuota,
  deserializePutAgenticBucketStorageQuota,
  serializeDeleteAgenticBucketStorageQuota,
  serializeGetAgenticBucketStorageQuota,
  serializePutAgenticBucketStorageQuota,
} from '../transform/agentic-bucket-quota.js'
import type { Command, OperationInput, OperationOutput } from '../../types.js'

/** Sets the default storage quota for new bucket spaces. */
export class PutAgenticBucketStorageQuota
  implements Command<PutAgenticBucketStorageQuotaRequest, PutAgenticBucketStorageQuotaResult> {
  readonly opName = 'PutAgenticBucketStorageQuota'
  readonly input: PutAgenticBucketStorageQuotaRequest

  constructor(input: PutAgenticBucketStorageQuotaRequest) {
    this.input = input
  }

  serialize(input: PutAgenticBucketStorageQuotaRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutAgenticBucketStorageQuota(input))
  }

  deserialize(output: OperationOutput): Promise<PutAgenticBucketStorageQuotaResult> {
    return deserializePutAgenticBucketStorageQuota(output)
  }
}

/** Reads the default storage quota for new bucket spaces. */
export class GetAgenticBucketStorageQuota
  implements Command<GetAgenticBucketStorageQuotaRequest, GetAgenticBucketStorageQuotaResult> {
  readonly opName = 'GetAgenticBucketStorageQuota'
  readonly input: GetAgenticBucketStorageQuotaRequest

  constructor(input: GetAgenticBucketStorageQuotaRequest) {
    this.input = input
  }

  serialize(input: GetAgenticBucketStorageQuotaRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetAgenticBucketStorageQuota(input))
  }

  deserialize(output: OperationOutput): Promise<GetAgenticBucketStorageQuotaResult> {
    return deserializeGetAgenticBucketStorageQuota(output)
  }
}

/** Deletes the default storage quota for new bucket spaces. */
export class DeleteAgenticBucketStorageQuota
  implements Command<DeleteAgenticBucketStorageQuotaRequest, DeleteAgenticBucketStorageQuotaResult> {
  readonly opName = 'DeleteAgenticBucketStorageQuota'
  readonly input: DeleteAgenticBucketStorageQuotaRequest

  constructor(input: DeleteAgenticBucketStorageQuotaRequest) {
    this.input = input
  }

  serialize(input: DeleteAgenticBucketStorageQuotaRequest): Promise<OperationInput> {
    return Promise.resolve(serializeDeleteAgenticBucketStorageQuota(input))
  }

  deserialize(output: OperationOutput): Promise<DeleteAgenticBucketStorageQuotaResult> {
    return deserializeDeleteAgenticBucketStorageQuota(output)
  }
}
