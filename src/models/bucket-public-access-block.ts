import type { RequestModel, ResultModel } from './common.js'

/** The container that stores the Block Public Access configuration of a bucket. */
export interface PublicAccessBlockConfiguration {
  /** Specifies whether Block Public Access is enabled. */
  blockPublicAccess?: boolean
}

/** The request for the PutBucketPublicAccessBlock operation. */
export interface PutBucketPublicAccessBlockRequest extends RequestModel {
  /** The name of the bucket. Required. */
  bucket?: string
  /** The Block Public Access configuration. Required. */
  publicAccessBlockConfiguration?: PublicAccessBlockConfiguration
}

/** The result for the PutBucketPublicAccessBlock operation. OSS answers with an empty body. */
export type PutBucketPublicAccessBlockResult = ResultModel

/** The request for the GetBucketPublicAccessBlock operation. */
export interface GetBucketPublicAccessBlockRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetBucketPublicAccessBlock operation. */
export interface GetBucketPublicAccessBlockResult extends ResultModel {
  /** The container that stores the Block Public Access configuration. */
  publicAccessBlockConfiguration?: PublicAccessBlockConfiguration
}

/** The request for the DeleteBucketPublicAccessBlock operation. */
export interface DeleteBucketPublicAccessBlockRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the DeleteBucketPublicAccessBlock operation. */
export type DeleteBucketPublicAccessBlockResult = ResultModel
