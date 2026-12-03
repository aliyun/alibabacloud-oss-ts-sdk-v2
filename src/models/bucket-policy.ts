import type { RequestModel, ResultModel } from './common.js'

/** The container that stores whether the bucket policy allows public access. */
export interface PolicyStatus {
  /** Specifies whether the current bucket policy allows public access. */
  isPublic?: boolean
}

/** The request for the PutBucketPolicy operation. */
export interface PutBucketPolicyRequest extends RequestModel {
  /** The name of the bucket. Required. */
  bucket?: string
  /** The policy document in JSON format. Required. */
  body?: string
}

/** The result for the PutBucketPolicy operation. OSS answers with an empty body. */
export type PutBucketPolicyResult = ResultModel

/** The request for the GetBucketPolicy operation. */
export interface GetBucketPolicyRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetBucketPolicy operation. */
export interface GetBucketPolicyResult extends ResultModel {
  /** The policy document in JSON format. */
  body: string
}

/** The request for the DeleteBucketPolicy operation. */
export interface DeleteBucketPolicyRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the DeleteBucketPolicy operation. */
export type DeleteBucketPolicyResult = ResultModel

/** The request for the GetBucketPolicyStatus operation. */
export interface GetBucketPolicyStatusRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetBucketPolicyStatus operation. */
export interface GetBucketPolicyStatusResult extends ResultModel {
  /** The container that stores whether the current bucket policy allows public access. */
  policyStatus?: PolicyStatus
}
