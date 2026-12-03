import type { RequestModel, ResultModel } from './common.js'

/** The container that stores one CORS rule. Up to 10 rules can be configured for a bucket. */
export interface CORSRule {
  /** The origins from which cross-origin requests are allowed. */
  allowedOrigins?: string[]
  /** The methods that can be used in cross-origin requests. */
  allowedMethods?: string[]
  /** The headers that are allowed in cross-origin requests. One `*` wildcard is supported. */
  allowedHeaders?: string[]
  /** The response headers that JavaScript applications can access. A `*` wildcard is not supported. */
  exposeHeaders?: string[]
  /** The period in seconds for which the browser can cache the preflight response. */
  maxAgeSeconds?: number
}

/** The container that stores CORS configuration. */
export interface CORSConfiguration {
  /** The CORS rules. Up to 10 rules can be configured for a bucket. */
  corsRules?: CORSRule[]
  /** Specifies whether the `Vary: Origin` response header is returned. */
  responseVary?: boolean
}

/** The request for the PutBucketCors operation. */
export interface PutBucketCorsRequest extends RequestModel {
  /** The name of the bucket. Required. */
  bucket?: string
  /** The CORS configuration. Required. */
  corsConfiguration?: CORSConfiguration
}

/** The result for the PutBucketCors operation. OSS answers with an empty body. */
export type PutBucketCorsResult = ResultModel

/** The request for the GetBucketCors operation. */
export interface GetBucketCorsRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetBucketCors operation. */
export interface GetBucketCorsResult extends ResultModel {
  /** The container that stores CORS configuration. */
  corsConfiguration?: CORSConfiguration
}

/** The request for the DeleteBucketCors operation. */
export interface DeleteBucketCorsRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the DeleteBucketCors operation. */
export type DeleteBucketCorsResult = ResultModel
