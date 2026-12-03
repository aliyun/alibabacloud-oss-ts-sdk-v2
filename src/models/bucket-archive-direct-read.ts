import type { RequestModel, ResultModel } from './common.js'

/** The container that stores the archive direct read configuration of a bucket. */
export interface ArchiveDirectReadConfiguration {
  /** Whether real-time access of Archive objects is enabled for the bucket. */
  enabled?: boolean
}

/** The request for the PutBucketArchiveDirectRead operation. */
export interface PutBucketArchiveDirectReadRequest extends RequestModel {
  /** The name of the bucket. Required. */
  bucket?: string
  /** The archive direct read configuration to apply. Required. */
  archiveDirectReadConfiguration?: ArchiveDirectReadConfiguration
}

/** The result for the PutBucketArchiveDirectRead operation. OSS answers with an empty body. */
export type PutBucketArchiveDirectReadResult = ResultModel

/** The request for the GetBucketArchiveDirectRead operation. */
export interface GetBucketArchiveDirectReadRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetBucketArchiveDirectRead operation. */
export interface GetBucketArchiveDirectReadResult extends ResultModel {
  /** The container that stores the archive direct read configuration of the bucket. */
  archiveDirectReadConfiguration?: ArchiveDirectReadConfiguration
}
