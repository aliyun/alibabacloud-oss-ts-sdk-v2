import type { RequestModel, ResultModel } from './common.js'

/** The container that stores the default server-side encryption method. */
export interface ApplyServerSideEncryptionByDefault {
  /** The default server-side encryption method. Valid values: KMS, AES256, and SM4. */
  sseAlgorithm?: string
  /** The CMK ID used when `sseAlgorithm` is KMS and a specified CMK is required. */
  kmsMasterKeyId?: string
  /** The algorithm used to encrypt objects when `sseAlgorithm` is KMS. Valid value: SM4. */
  kmsDataEncryption?: string
}

/**
 * The server-side encryption rule of a bucket, serialized as the
 * `ServerSideEncryptionRule` root element. Distinct from the flattened
 * `ServerSideEncryptionRule` used by PutBucket and GetBucketInfo.
 */
export interface BucketEncryptionRule {
  /** The container that stores the default server-side encryption method. */
  applyServerSideEncryptionByDefault?: ApplyServerSideEncryptionByDefault
}

/** The request for the PutBucketEncryption operation. */
export interface PutBucketEncryptionRequest extends RequestModel {
  /** The name of the bucket. Required. */
  bucket?: string
  /** The encryption rule to configure. Required. */
  serverSideEncryptionRule?: BucketEncryptionRule
}

/** The result for the PutBucketEncryption operation. OSS answers with an empty body. */
export type PutBucketEncryptionResult = ResultModel

/** The request for the GetBucketEncryption operation. */
export interface GetBucketEncryptionRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetBucketEncryption operation. */
export interface GetBucketEncryptionResult extends ResultModel {
  /** The encryption rule configured for the bucket. */
  serverSideEncryptionRule?: BucketEncryptionRule
}

/** The request for the DeleteBucketEncryption operation. */
export interface DeleteBucketEncryptionRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the DeleteBucketEncryption operation. */
export type DeleteBucketEncryptionResult = ResultModel
