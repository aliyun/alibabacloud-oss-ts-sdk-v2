import type { RequestModel, ResultModel } from './common.js'

/** The default homepage of a static website. */
export interface IndexDocument {
  /** The default homepage, e.g. index.html. */
  suffix?: string
  /** Whether to redirect access to a subdirectory to its default homepage. */
  supportSubDir?: boolean
  /** How a missing homepage is handled when SupportSubDir is true. */
  type?: number
}

/** The default 404 page of a static website. */
export interface ErrorDocument {
  /** The error page. */
  key?: string
  /** The HTTP status code returned with the error page. */
  httpStatus?: number
}

/** A header that must be present with the given value for the rule to match. */
export interface RoutingRuleIncludeHeader {
  /** The name of the header. */
  key?: string
  /** The rule matches when the header value equals this value. */
  equals?: string
  /** The rule matches when the header value starts with this value. */
  startsWith?: string
  /** The rule matches when the header value ends with this value. */
  endsWith?: string
}

/** The matching condition of a routing rule. */
export interface RoutingRuleCondition {
  /** The prefix an object name must have for the rule to match. */
  keyPrefixEquals?: string
  /** The suffix an object name must have for the rule to match. */
  keySuffixEquals?: string
  /** The HTTP status code that must be returned for the rule to match. */
  httpErrorCodeReturnedEquals?: number
  /** The headers the request must contain for the rule to match, up to 10. */
  includeHeaders?: RoutingRuleIncludeHeader[]
}

/** A header sent to the origin regardless of the request headers. */
export interface MirrorHeadersSet {
  /** The name of the header. */
  key?: string
  /** The value of the header. */
  value?: string
}

/** The headers handled when using mirror-based back-to-origin. */
export interface MirrorHeaders {
  /** Whether to pass through all request headers to the origin. */
  passAll?: boolean
  /** The headers passed through to the origin, up to 10. */
  passes?: string[]
  /** The headers that are not passed through to the origin, up to 10. */
  removes?: string[]
  /** The headers sent to the origin, up to 10. */
  sets?: MirrorHeadersSet[]
}

/** A tag saved with the object during mirror-based back-to-origin. */
export interface MirrorTagging {
  /** The tag key. */
  key?: string
  /** The tag value. */
  value?: string
}

/** The tags to save with the object during mirror-based back-to-origin. */
export interface MirrorTaggings {
  /** The tag rules. */
  taggings?: MirrorTagging[]
}

/** An additional origin used by mirror-based back-to-origin. */
export interface MirrorMultiAlternate {
  /** The distinct number of the origin. */
  mirrorMultiAlternateNumber?: number
  /** The URL of the origin. */
  mirrorMultiAlternateURL?: string
  /** The VPC ID of the origin. */
  mirrorMultiAlternateVpcId?: string
  /** The region of the origin. */
  mirrorMultiAlternateDstRegion?: string
}

/** The additional origins used by mirror-based back-to-origin. */
export interface MirrorMultiAlternates {
  /** The origin configurations. */
  mirrorMultiAlternates?: MirrorMultiAlternate[]
}

/** The authentication information for the origin in mirror-based back-to-origin. */
export interface MirrorAuth {
  /** The AccessKey ID used to sign origin requests. */
  accessKeyId?: string
  /** The AccessKey secret used to sign origin requests. */
  accessKeySecret?: string
  /** The signature type. */
  authType?: string
  /** The signing region. */
  region?: string
}

/** A response header set by mirror-based back-to-origin. */
export interface ReturnHeader {
  /** The name of the response header. */
  key?: string
  /** The value of the response header. */
  value?: string
}

/** The response headers set by mirror-based back-to-origin. */
export interface MirrorReturnHeaders {
  /** The header rules. */
  returnHeaders?: ReturnHeader[]
}

/** The action performed when a routing rule matches. */
export interface RoutingRuleRedirect {
  /** The origin URL for mirror-based back-to-origin. */
  mirrorURL?: string
  /** Whether to follow a 3xx response from the origin. */
  mirrorFollowRedirect?: boolean
  /** Whether to replace the object prefix with replaceKeyPrefixWith. */
  enableReplacePrefix?: boolean
  /** The string that replaces the requested object name. */
  replaceKeyWith?: string
  /** The domain name used for the redirect. */
  hostName?: string
  /** Whether to include the original query string in the redirect. */
  passQueryString?: boolean
  /** The headers handled during mirror-based back-to-origin. */
  mirrorHeaders?: MirrorHeaders
  /** The string that replaces the object prefix during the redirect. */
  replaceKeyPrefixWith?: string
  /** The redirect type: Mirror, External or AliCDN. */
  redirectType?: string
  /** Whether to pass through SNI in mirror-based back-to-origin. */
  mirrorSNI?: boolean
  /** The protocol used for the redirect: http or https. */
  protocol?: string
  /** Whether to check the MD5 hash returned by the origin. */
  mirrorCheckMd5?: boolean
  /** The HTTP redirect code: 301, 302 or 307. */
  httpRedirectCode?: number
  /** Whether to pass through the original slashes to the origin. */
  mirrorPassOriginalSlashes?: boolean
  /** Whether to include the original query string in the origin request. */
  mirrorPassQueryString?: boolean
  /** The origin status codes that trigger the asynchronous pull mode. */
  mirrorAsyncStatus?: number
  /** The authentication information for the origin. */
  mirrorAuth?: MirrorAuth
  /** The probe URL for mirror-based back-to-origin. */
  mirrorURLProbe?: string
  /** Whether to allow video snapshot in mirror-based back-to-origin. */
  mirrorAllowVideoSnapshot?: boolean
  /** The slave URL for mirror-based back-to-origin. */
  mirrorURLSlave?: string
  /** The destination VPC ID of the express tunnel. */
  mirrorDstVpcId?: string
  /** Whether to use the user's last modified time in mirror-based back-to-origin. */
  mirrorUserLastModified?: boolean
  /** Whether to use a role for mirror-based back-to-origin. */
  mirrorUsingRole?: boolean
  /** Whether to use an express tunnel for mirror-based back-to-origin. */
  mirrorIsExpressTunnel?: boolean
  /** Whether not to save data in mirror-based back-to-origin. */
  mirrorProxyPass?: boolean
  /** The tags to save with the object. */
  mirrorTaggings?: MirrorTaggings
  /** The slave VPC ID of the express tunnel. */
  mirrorDstSlaveVpcId?: string
  /** The destination region of the express tunnel. */
  mirrorDstRegion?: string
  /** Whether to switch all errors in mirror-based back-to-origin. */
  mirrorSwitchAllErrors?: boolean
  /** The tunnel ID for mirror-based back-to-origin. */
  mirrorTunnelId?: string
  /** The role name used for mirror-based back-to-origin. */
  mirrorRole?: string
  /** Whether to allow GetImageInfo in mirror-based back-to-origin. */
  mirrorAllowGetImageInfo?: boolean
  /** Whether to save OSS metadata in mirror-based back-to-origin. */
  mirrorSaveOssMeta?: boolean
  /** Whether to allow HeadObject in mirror-based back-to-origin. */
  mirrorAllowHeadObject?: boolean
  /** The additional origins used by mirror-based back-to-origin. */
  mirrorMultiAlternates?: MirrorMultiAlternates
  /** The origin status codes passed through to the client. */
  transparentMirrorResponseCodes?: string
  /** The response headers set by mirror-based back-to-origin. */
  mirrorReturnHeaders?: MirrorReturnHeaders
}

/** The Lua script configuration of a routing rule. */
export interface RoutingRuleLuaConfig {
  /** The name of the Lua script. */
  script?: string
}

/** A redirection or mirroring-based back-to-origin rule. */
export interface RoutingRule {
  /** The sequence number used to match the rules. */
  ruleNumber?: number
  /** The matching condition. */
  condition?: RoutingRuleCondition
  /** The action performed when the rule matches. */
  redirect?: RoutingRuleRedirect
  /** The Lua script configuration of the rule. */
  luaConfig?: RoutingRuleLuaConfig
}

/** The redirection rules of a static website. */
export interface RoutingRules {
  /** The rules, up to 20. */
  routingRules?: RoutingRule[]
}

/** The static website configuration of a bucket. */
export interface WebsiteConfiguration {
  /** The default homepage. */
  indexDocument?: IndexDocument
  /** The default 404 page. */
  errorDocument?: ErrorDocument
  /** The redirection rules. */
  routingRules?: RoutingRules
}

/** The request for the PutBucketWebsite operation. */
export interface PutBucketWebsiteRequest extends RequestModel {
  /** The name of the bucket. Required. */
  bucket?: string
  /** The website configuration to apply. Required. */
  websiteConfiguration?: WebsiteConfiguration
}

/** The result for the PutBucketWebsite operation. OSS answers with an empty body. */
export type PutBucketWebsiteResult = ResultModel

/** The request for the GetBucketWebsite operation. */
export interface GetBucketWebsiteRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the GetBucketWebsite operation. */
export interface GetBucketWebsiteResult extends ResultModel {
  /** The static website configuration of the bucket. */
  websiteConfiguration?: WebsiteConfiguration
}

/** The request for the DeleteBucketWebsite operation. */
export interface DeleteBucketWebsiteRequest extends RequestModel {
  /** The name of the bucket. Required, and the only field. */
  bucket?: string
}

/** The result for the DeleteBucketWebsite operation. OSS answers with an empty body. */
export type DeleteBucketWebsiteResult = ResultModel
