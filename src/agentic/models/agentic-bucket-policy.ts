import type { RequestModel, ResultModel } from '../../models/common.js'
import type { RequestBody } from '../../transport/types.js'

/** The request for the PutAgenticBucketPolicy operation. */
export interface PutAgenticBucketPolicyRequest extends RequestModel {
  /** The short name of the agentic bucket. Required. */
  bucket?: string
  /** The policy of the agentic bucket, in JSON format. Required. */
  body?: RequestBody
}

/** The result for the PutAgenticBucketPolicy operation. OSS answers with an empty body. */
export type PutAgenticBucketPolicyResult = ResultModel

/** The request for the GetAgenticBucketPolicy operation. */
export interface GetAgenticBucketPolicyRequest extends RequestModel {
  /** The short name of the agentic bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetAgenticBucketPolicy operation. */
export interface GetAgenticBucketPolicyResult extends ResultModel {
  /** The policy of the agentic bucket, in JSON format. `''` when the bucket has none. */
  policy: string
}

/** The request for the DeleteAgenticBucketPolicy operation. */
export interface DeleteAgenticBucketPolicyRequest extends RequestModel {
  /** The short name of the agentic bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the DeleteAgenticBucketPolicy operation. */
export type DeleteAgenticBucketPolicyResult = ResultModel
