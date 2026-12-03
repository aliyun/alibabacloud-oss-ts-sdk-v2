import type { RequestModel, ResultModel } from './common.js'

/** The container that stores access monitor configuration. */
export interface AccessMonitorConfiguration {
  /** The access tracking status of the bucket. Valid values: Enabled, Disabled. */
  status?: string
}

/** The request for the PutBucketAccessMonitor operation. */
export interface PutBucketAccessMonitorRequest extends RequestModel {
  /** The name of the bucket. Required. */
  bucket?: string
  /** The access monitor configuration. Required. */
  accessMonitorConfiguration?: AccessMonitorConfiguration
}

/** The result for the PutBucketAccessMonitor operation. OSS answers with an empty body. */
export type PutBucketAccessMonitorResult = ResultModel

/** The request for the GetBucketAccessMonitor operation. */
export interface GetBucketAccessMonitorRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetBucketAccessMonitor operation. */
export interface GetBucketAccessMonitorResult extends ResultModel {
  /** The access monitor configuration of the bucket. */
  accessMonitorConfiguration?: AccessMonitorConfiguration
}
