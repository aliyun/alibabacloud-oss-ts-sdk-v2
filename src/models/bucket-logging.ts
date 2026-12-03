import type { RequestModel, ResultModel } from './common.js'

/** The container that stores the information about access log collection. */
export interface LoggingEnabled {
  /** The bucket that stores access logs. */
  targetBucket?: string
  /** The prefix of the log objects. This parameter can be left empty. */
  targetPrefix?: string
  /** The role used to transfer logs. */
  loggingRole?: string
}

/** The container used to store access logging configuration of a bucket. */
export interface BucketLoggingStatus {
  /** The logging configuration. Absent when logging is disabled. */
  loggingEnabled?: LoggingEnabled
}

/** The request for the PutBucketLogging operation. */
export interface PutBucketLoggingRequest extends RequestModel {
  /** The name of the bucket. Required. */
  bucket?: string
  /** The logging configuration to enable. Required. */
  bucketLoggingStatus?: BucketLoggingStatus
}

/** The result for the PutBucketLogging operation. OSS answers with an empty body. */
export type PutBucketLoggingResult = ResultModel

/** The request for the GetBucketLogging operation. */
export interface GetBucketLoggingRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetBucketLogging operation. */
export interface GetBucketLoggingResult extends ResultModel {
  /** The access logging configuration of the bucket. */
  bucketLoggingStatus?: BucketLoggingStatus
}

/** The request for the DeleteBucketLogging operation. */
export interface DeleteBucketLoggingRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the DeleteBucketLogging operation. */
export type DeleteBucketLoggingResult = ResultModel
