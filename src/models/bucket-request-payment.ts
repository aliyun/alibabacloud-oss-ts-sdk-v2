import type { RequestModel, ResultModel } from './common.js'

/** Indicates the container for the payer. */
export interface RequestPaymentConfiguration {
  /** Indicates who pays the download and request fees. Valid values: BucketOwner, Requester. */
  payer?: string
}

/** The request for the PutBucketRequestPayment operation. */
export interface PutBucketRequestPaymentRequest extends RequestModel {
  /** The name of the bucket. Required. */
  bucket?: string
  /** The request payment configuration. Required. */
  requestPaymentConfiguration?: RequestPaymentConfiguration
}

/** The result for the PutBucketRequestPayment operation. OSS answers with an empty body. */
export type PutBucketRequestPaymentResult = ResultModel

/** The request for the GetBucketRequestPayment operation. */
export interface GetBucketRequestPaymentRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetBucketRequestPayment operation. */
export interface GetBucketRequestPaymentResult extends ResultModel {
  /** The request payment configuration of the bucket. */
  requestPaymentConfiguration?: RequestPaymentConfiguration
}
