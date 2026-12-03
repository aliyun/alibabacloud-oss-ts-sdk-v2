import type { RequestModel, ResultModel } from './common.js'

/** The TLS version configuration of a bucket. */
export interface TLS {
  /** Whether TLS version management is enabled for the bucket. */
  enable?: boolean
  /** The allowed TLS versions, e.g. TLSv1.2, TLSv1.3. */
  tlsVersions?: string[]
}

/** The cipher suite configuration of a bucket. */
export interface CipherSuite {
  /** Whether the cipher suite configuration is enabled. */
  enable?: boolean
  /** Whether the strong cipher suite is used. */
  strongCipherSuite?: boolean
  /** The custom cipher suites. */
  customCipherSuites?: string[]
  /** The custom TLS 1.3 cipher suites. */
  tls13CustomCipherSuites?: string[]
}

/** The container that stores the HTTPS configuration of a bucket. */
export interface HttpsConfiguration {
  /** The container that stores the TLS version configuration. */
  tls?: TLS
  /** The container that stores the cipher suite configuration. */
  cipherSuite?: CipherSuite
}

/** The request for the PutBucketHttpsConfig operation. */
export interface PutBucketHttpsConfigRequest extends RequestModel {
  /** The name of the bucket. Required. */
  bucket?: string
  /** The HTTPS configuration to apply. Required. */
  httpsConfiguration?: HttpsConfiguration
}

/** The result for the PutBucketHttpsConfig operation. OSS answers with an empty body. */
export type PutBucketHttpsConfigResult = ResultModel

/** The request for the GetBucketHttpsConfig operation. */
export interface GetBucketHttpsConfigRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetBucketHttpsConfig operation. */
export interface GetBucketHttpsConfigResult extends ResultModel {
  /** The container that stores the HTTPS configuration of the bucket. */
  httpsConfiguration?: HttpsConfiguration
}
