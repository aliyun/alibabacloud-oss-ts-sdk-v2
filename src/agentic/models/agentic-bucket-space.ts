import type { Owner } from '../../models/bucket-basic.js'
import type { RequestModel, ResultModel } from '../../models/common.js'

/** The summary of one bucket space in a ListBucketSpaces listing. */
export interface BucketSpaceSummary {
  /** The name of the bucket space. */
  name?: string
  /** The region in which the bucket space is located. */
  location?: string
  /** The time when the bucket space was created. */
  creationDate?: Date
  /** The storage class of the bucket space. */
  storageClass?: string
}

/** The request for the ListBucketSpaces operation. */
export interface ListBucketSpacesRequest extends RequestModel {
  /** The short name of the agentic bucket. Required. */
  bucket?: string
  /** The prefix that the names of the returned bucket spaces must contain. */
  prefix?: string
  /**
   * The token from which the list operation starts. Use the `nextContinuationToken` of the previous
   * response.
   */
  continuationToken?: string
  /** The name of the bucket space after which the list operation begins, sorted alphabetically. */
  startAfter?: string
  /** The maximum number of bucket spaces that can be returned. */
  maxKeys?: number
}

/** The result for the ListBucketSpaces operation. */
export interface ListBucketSpacesResult extends ResultModel {
  /** The owner of the bucket spaces. */
  owner?: Owner
  /** The bucket spaces in the agentic bucket. */
  bucketSpaces?: BucketSpaceSummary[]
  /** The prefix that the names of the returned bucket spaces contain. */
  prefix?: string
  /** The maximum number of bucket spaces that can be returned. */
  maxKeys?: number
  /** The token from which the list operation started. */
  continuationToken?: string
  /** The token from which the next list operation starts. */
  nextContinuationToken?: string
  /** The name of the bucket space after which the list operation began. */
  startAfter?: string
  /** Indicates whether the returned results are truncated. */
  isTruncated?: boolean
}
