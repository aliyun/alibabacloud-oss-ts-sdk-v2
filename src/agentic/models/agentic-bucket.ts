import type { ServerSideEncryptionRule } from '../../models/bucket-basic.js'
import type { RequestModel, ResultModel } from '../../models/common.js'

/** The configuration for the CreateAgenticBucket operation. */
export interface CreateAgenticBucketConfiguration {
  /**
   * The storage class of the agentic bucket. Valid values: Standard, IA, Archive, ColdArchive,
   * DeepColdArchive.
   */
  storageClass?: string
  /** The redundancy type of the agentic bucket. Valid values: LRS, ZRS. */
  dataRedundancyType?: string
}

/** The request for the CreateAgenticBucket operation. */
export interface CreateAgenticBucketRequest extends RequestModel {
  /**
   * The short name of the agentic bucket. Required. An agentic client expands it to
   * `{bucket}-{accountId}-{region}-ab-apsr`.
   */
  bucket?: string
  /** The configuration information for the agentic bucket. */
  createAgenticBucketConfiguration?: CreateAgenticBucketConfiguration
}

/** The result for the CreateAgenticBucket operation. OSS answers with an empty body. */
export type CreateAgenticBucketResult = ResultModel

/** The request for the DeleteAgenticBucket operation. */
export interface DeleteAgenticBucketRequest extends RequestModel {
  /** The short name of the agentic bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the DeleteAgenticBucket operation. */
export type DeleteAgenticBucketResult = ResultModel

/** The request for the GetAgenticBucket operation. */
export interface GetAgenticBucketRequest extends RequestModel {
  /** The short name of the agentic bucket. Required, and the only field. */
  bucket?: string
}

/** The information about an agentic bucket. */
export interface AgenticBucketInfo {
  /** The name of the agentic bucket, as expanded by the client. */
  name?: string
  /** The account ID of the agentic bucket owner. */
  owner?: string
  /** The region in which the agentic bucket is located. */
  region?: string
  /** The storage class of the agentic bucket. */
  storageClass?: string
  /** The data redundancy type of the agentic bucket. */
  dataRedundancyType?: string
  /** The status of the agentic bucket. */
  status?: string
  /** The resource type of the agentic bucket. */
  bucketResourceType?: string
  /** The time when the agentic bucket was created. */
  createTime?: Date
  /** The access control list (ACL) of the agentic bucket. */
  acl?: string
  /** The Block Public Access configuration of the agentic bucket. */
  publicAccessBlock?: string
  /** The server-side encryption rule of the agentic bucket. */
  serverSideEncryptionRule?: ServerSideEncryptionRule
  /** The versioning state of the agentic bucket. */
  versioning?: string
  /** The policy of the agentic bucket, in JSON format. */
  bucketPolicy?: string
}

/** The result for the GetAgenticBucket operation. */
export interface GetAgenticBucketResult extends ResultModel {
  /** The information about the agentic bucket. */
  agenticBucketInfo?: AgenticBucketInfo
}

/** The status configuration of an agentic bucket. */
export interface AgenticBucketStatus {
  /** The status of the agentic bucket. */
  status?: string
}

/** The request for the PutAgenticBucketStatus operation. */
export interface PutAgenticBucketStatusRequest extends RequestModel {
  /** The short name of the agentic bucket. Required. */
  bucket?: string
  /** The status configuration of the agentic bucket. Required. */
  agenticBucketStatus?: AgenticBucketStatus
}

/** The result for the PutAgenticBucketStatus operation. OSS answers with an empty body. */
export type PutAgenticBucketStatusResult = ResultModel

/** The summary of one agentic bucket in a ListAgenticBuckets listing. */
export interface AgenticBucketSummary {
  /** The name of the agentic bucket. */
  name?: string
  /** The storage class of the agentic bucket. */
  storageClass?: string
  /** The data redundancy type of the agentic bucket. */
  dataRedundancyType?: string
  /** The time when the agentic bucket was created. */
  createTime?: Date
}

/** The request for the ListAgenticBuckets operation. */
export interface ListAgenticBucketsRequest extends RequestModel {
  /**
   * The token from which the list operation starts. Use the `nextContinuationToken` of the previous
   * response.
   */
  continuationToken?: string
  /** The maximum number of agentic buckets that can be returned. */
  maxKeys?: number
}

/** The result for the ListAgenticBuckets operation. */
export interface ListAgenticBucketsResult extends ResultModel {
  /** The region in which the agentic buckets are located. */
  region?: string
  /** The account ID of the agentic buckets' owner. */
  owner?: string
  /** The token from which the list operation started. */
  continuationToken?: string
  /** The token from which the next list operation starts. */
  nextContinuationToken?: string
  /** Indicates whether the returned results are truncated. */
  isTruncated?: boolean
  /** The agentic buckets owned by the account. */
  agenticBuckets?: AgenticBucketSummary[]
}
