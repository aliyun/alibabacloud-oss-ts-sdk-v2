import type { RequestModel, ResultModel } from './common.js'

/** The container that stores the bucket storage quota configuration. */
export interface QuotaConfiguration {
  /** The storage capacity limit, in bytes. It must be a positive integer. */
  storageQuota?: number
  /** The quota mode. Valid values: Strict, Warning. Case-sensitive. */
  mode?: string
  /** The last measured used capacity of the bucket, in bytes. Only returned by GetBucketStorageQuota. */
  currentUsage?: number
}

/** The request for the PutBucketStorageQuota operation. */
export interface PutBucketStorageQuotaRequest extends RequestModel {
  /** The name of the bucket. Required. */
  bucket?: string
  /** The storage quota configuration to apply. Required. */
  quotaConfiguration?: QuotaConfiguration
}

/** The result for the PutBucketStorageQuota operation. OSS answers with an empty body. */
export type PutBucketStorageQuotaResult = ResultModel

/** The request for the GetBucketStorageQuota operation. */
export interface GetBucketStorageQuotaRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetBucketStorageQuota operation. */
export interface GetBucketStorageQuotaResult extends ResultModel {
  /** The storage quota configuration of the bucket. */
  quotaConfiguration?: QuotaConfiguration
}

/** The request for the DeleteBucketStorageQuota operation. */
export interface DeleteBucketStorageQuotaRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the DeleteBucketStorageQuota operation. */
export type DeleteBucketStorageQuotaResult = ResultModel
