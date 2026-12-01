import type { ServerSideEncryptionRule } from '../../models/bucket-basic.js'
import type { RequestModel, ResultModel } from '../../models/common.js'

/** The request for the PutAgenticBucketEncryption operation. */
export interface PutAgenticBucketEncryptionRequest extends RequestModel {
  /** The short name of the agentic bucket. Required. */
  bucket?: string
  /** The server-side encryption rule of the agentic bucket. Required. */
  serverSideEncryptionRule?: ServerSideEncryptionRule
}

/** The result for the PutAgenticBucketEncryption operation. OSS answers with an empty body. */
export type PutAgenticBucketEncryptionResult = ResultModel

/** The request for the GetAgenticBucketEncryption operation. */
export interface GetAgenticBucketEncryptionRequest extends RequestModel {
  /** The short name of the agentic bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetAgenticBucketEncryption operation. */
export interface GetAgenticBucketEncryptionResult extends ResultModel {
  /** The server-side encryption rule of the agentic bucket. */
  serverSideEncryptionRule?: ServerSideEncryptionRule
}

/** The request for the DeleteAgenticBucketEncryption operation. */
export interface DeleteAgenticBucketEncryptionRequest extends RequestModel {
  /** The short name of the agentic bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the DeleteAgenticBucketEncryption operation. */
export type DeleteAgenticBucketEncryptionResult = ResultModel
