import type { Owner } from '../../models/bucket-basic.js'
import type { RequestModel, ResultModel } from '../../models/common.js'

/** The request for the PutAgenticBucketAcl operation. */
export interface PutAgenticBucketAclRequest extends RequestModel {
  /** The short name of the agentic bucket. Required. */
  bucket?: string
  /**
   * The access control list (ACL) of the agentic bucket. Required. Valid values: private,
   * public-read, public-read-write.
   */
  acl?: string
}

/** The result for the PutAgenticBucketAcl operation. OSS answers with an empty body. */
export type PutAgenticBucketAclResult = ResultModel

/** The request for the GetAgenticBucketAcl operation. */
export interface GetAgenticBucketAclRequest extends RequestModel {
  /** The short name of the agentic bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetAgenticBucketAcl operation. */
export interface GetAgenticBucketAclResult extends ResultModel {
  /** The access control list (ACL) of the agentic bucket. */
  acl?: string
  /** The owner of the agentic bucket. */
  owner?: Owner
}
