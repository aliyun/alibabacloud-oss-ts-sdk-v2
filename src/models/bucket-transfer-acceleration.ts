import type { RequestModel, ResultModel } from './common.js'

/** The container that stores the transfer acceleration configuration. */
export interface TransferAccelerationConfiguration {
  /** Whether transfer acceleration is enabled for the bucket. */
  enabled?: boolean
}

/** The request for the PutBucketTransferAcceleration operation. */
export interface PutBucketTransferAccelerationRequest extends RequestModel {
  /** The name of the bucket. Required. */
  bucket?: string
  /** The transfer acceleration configuration to apply. Required. */
  transferAccelerationConfiguration?: TransferAccelerationConfiguration
}

/** The result for the PutBucketTransferAcceleration operation. OSS answers with an empty body. */
export type PutBucketTransferAccelerationResult = ResultModel

/** The request for the GetBucketTransferAcceleration operation. */
export interface GetBucketTransferAccelerationRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetBucketTransferAcceleration operation. */
export interface GetBucketTransferAccelerationResult extends ResultModel {
  /** The container that stores the transfer acceleration configuration. */
  transferAccelerationConfiguration?: TransferAccelerationConfiguration
}
