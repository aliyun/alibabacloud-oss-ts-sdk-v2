import type { VersioningConfiguration } from '../../models/bucket-versioning.js'
import type { RequestModel, ResultModel } from '../../models/common.js'

/** The request for the PutAgenticBucketVersioning operation. */
export interface PutAgenticBucketVersioningRequest extends RequestModel {
  /** The short name of the agentic bucket. Required. */
  bucket?: string
  /** The versioning configuration of the agentic bucket. Required. */
  versioningConfiguration?: VersioningConfiguration
}

/** The result for the PutAgenticBucketVersioning operation. OSS answers with an empty body. */
export type PutAgenticBucketVersioningResult = ResultModel

/** The request for the GetAgenticBucketVersioning operation. */
export interface GetAgenticBucketVersioningRequest extends RequestModel {
  /** The short name of the agentic bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetAgenticBucketVersioning operation. */
export interface GetAgenticBucketVersioningResult extends ResultModel {
  /** The versioning configuration of the agentic bucket. */
  versioningConfiguration?: VersioningConfiguration
}
