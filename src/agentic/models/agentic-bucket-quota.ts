import type { RequestModel, ResultModel } from '../../models/common.js'

/** The default storage quota configuration for new bucket spaces. */
export interface QuotaConfiguration {
  /** The maximum storage capacity, in bytes. */
  storageQuota?: number
  /** The enforcement mode of the storage quota. Valid values: Strict, Warning. */
  mode?: string
  /** The most recently calculated storage usage, in bytes. Reported by OSS alone. */
  currentUsage?: number
}

/** The request for the PutAgenticBucketStorageQuota operation. */
export interface PutAgenticBucketStorageQuotaRequest extends RequestModel {
  /** The short name of the agentic bucket. Required. */
  bucket?: string
  /** The default storage quota configuration for new bucket spaces. Required. */
  quotaConfiguration?: QuotaConfiguration
}

/** The result for the PutAgenticBucketStorageQuota operation. OSS answers with an empty body. */
export type PutAgenticBucketStorageQuotaResult = ResultModel

/** The request for the GetAgenticBucketStorageQuota operation. */
export interface GetAgenticBucketStorageQuotaRequest extends RequestModel {
  /** The short name of the agentic bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetAgenticBucketStorageQuota operation. */
export interface GetAgenticBucketStorageQuotaResult extends ResultModel {
  /** The default storage quota configuration for new bucket spaces. */
  quotaConfiguration?: QuotaConfiguration
}

/** The request for the DeleteAgenticBucketStorageQuota operation. */
export interface DeleteAgenticBucketStorageQuotaRequest extends RequestModel {
  /** The short name of the agentic bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the DeleteAgenticBucketStorageQuota operation. */
export type DeleteAgenticBucketStorageQuotaResult = ResultModel
