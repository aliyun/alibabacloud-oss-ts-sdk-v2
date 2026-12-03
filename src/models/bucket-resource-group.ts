import type { RequestModel, ResultModel } from './common.js'

/** The container that stores the resource group ID of a bucket. */
export interface BucketResourceGroupConfiguration {
  /** The ID of the resource group to which the bucket belongs. */
  resourceGroupId?: string
}

/** The request for the PutBucketResourceGroup operation. */
export interface PutBucketResourceGroupRequest extends RequestModel {
  /** The name of the bucket. Required. */
  bucket?: string
  /** The resource group configuration to apply. Required. */
  bucketResourceGroupConfiguration?: BucketResourceGroupConfiguration
}

/** The result for the PutBucketResourceGroup operation. OSS answers with an empty body. */
export type PutBucketResourceGroupResult = ResultModel

/** The request for the GetBucketResourceGroup operation. */
export interface GetBucketResourceGroupRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetBucketResourceGroup operation. */
export interface GetBucketResourceGroupResult extends ResultModel {
  /** The container that stores the resource group ID of the bucket. */
  bucketResourceGroupConfiguration?: BucketResourceGroupConfiguration
}
