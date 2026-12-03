import type { RequestModel, ResultModel } from './common.js'
import type { Tagging } from './object-tagging.js'

/** The request for the PutBucketTags operation. */
export interface PutBucketTagsRequest extends RequestModel {
  /** The name of the bucket. Required. */
  bucket?: string
  /** The tags to attach to the bucket. Required. */
  tagging?: Tagging
}

/** The result for the PutBucketTags operation. OSS answers with an empty body. */
export type PutBucketTagsResult = ResultModel

/** The request for the GetBucketTags operation. */
export interface GetBucketTagsRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetBucketTags operation. */
export interface GetBucketTagsResult extends ResultModel {
  /** The tags attached to the bucket. An empty TagSet means the bucket has no tags. */
  tagging?: Tagging
}

/** The request for the DeleteBucketTags operation. */
export interface DeleteBucketTagsRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the DeleteBucketTags operation. */
export type DeleteBucketTagsResult = ResultModel
