import type { RequestModel, ResultModel } from '../../models/common.js'

/** The Block Public Access configuration of an agentic bucket. */
export interface PublicAccessBlockConfiguration {
  /**
   * Whether Block Public Access is enabled. `true` enables it; `false` (the default) disables it.
   */
  blockPublicAccess?: boolean
}

/** The request for the PutAgenticBucketPublicAccessBlock operation. */
export interface PutAgenticBucketPublicAccessBlockRequest extends RequestModel {
  /** The short name of the agentic bucket. Required. */
  bucket?: string
  /** The Block Public Access configuration of the agentic bucket. Required. */
  publicAccessBlockConfiguration?: PublicAccessBlockConfiguration
}

/** The result for the PutAgenticBucketPublicAccessBlock operation. OSS answers with an empty body. */
export type PutAgenticBucketPublicAccessBlockResult = ResultModel

/** The request for the GetAgenticBucketPublicAccessBlock operation. */
export interface GetAgenticBucketPublicAccessBlockRequest extends RequestModel {
  /** The short name of the agentic bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetAgenticBucketPublicAccessBlock operation. */
export interface GetAgenticBucketPublicAccessBlockResult extends ResultModel {
  /** The Block Public Access configuration of the agentic bucket. */
  publicAccessBlockConfiguration?: PublicAccessBlockConfiguration
}

/** The request for the DeleteAgenticBucketPublicAccessBlock operation. */
export interface DeleteAgenticBucketPublicAccessBlockRequest extends RequestModel {
  /** The short name of the agentic bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the DeleteAgenticBucketPublicAccessBlock operation. */
export type DeleteAgenticBucketPublicAccessBlockResult = ResultModel
