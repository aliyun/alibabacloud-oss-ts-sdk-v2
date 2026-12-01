import type {
  AgenticBucketInfo,
  AgenticBucketStatus,
  AgenticBucketSummary,
  CreateAgenticBucketConfiguration,
  CreateAgenticBucketRequest,
  CreateAgenticBucketResult,
  DeleteAgenticBucketRequest,
  DeleteAgenticBucketResult,
  GetAgenticBucketRequest,
  GetAgenticBucketResult,
  ListAgenticBucketsRequest,
  ListAgenticBucketsResult,
  PutAgenticBucketStatusRequest,
  PutAgenticBucketStatusResult,
} from '../models/agentic-bucket.js'
import {
  requireField,
  resultCommon,
  setContentTypeIfAbsent,
  setDefaultContentMd5,
  setNumber,
  setString,
  toBoolean,
  toDate,
} from '../../transform/common.js'
import type { OperationInput, OperationOutput } from '../../types.js'
import { createHeaderFields } from '../../utils/header-fields.js'
import type { XmlNode } from '../../xml/parse.js'
import { childOf, childrenOf, textOf } from '../../xml/parse.js'
import {
  CONTENT_TYPE_DEFAULT,
  CONTENT_TYPE_XML,
  agenticParameters,
  element,
  parseNamedRoot,
  readServerSideEncryptionRuleOf,
  rootOf,
  serializeEmpty,
  serializeXmlBody,
} from './common.js'

// --- CreateAgenticBucket ---

/** Returns the `CreateAgenticBucketConfiguration` body, or `undefined` when it has no elements. */
function createAgenticBucketConfigurationXml(config?: CreateAgenticBucketConfiguration): string | undefined {
  if (config === undefined) return undefined
  const children: XmlNode[] = []
  if (config.storageClass !== undefined) children.push(element('StorageClass', config.storageClass))
  if (config.dataRedundancyType !== undefined) children.push(element('DataRedundancyType', config.dataRedundancyType))
  if (children.length === 0) return undefined
  return rootOf('CreateAgenticBucketConfiguration', children)
}

export function serializeCreateAgenticBucket(request: CreateAgenticBucketRequest): OperationInput {
  return serializeXmlBody(
    'CreateAgenticBucket',
    'PUT',
    request.bucket,
    ['agenticBucket'],
    request.headers,
    request.parameters,
    createAgenticBucketConfigurationXml(request.createAgenticBucketConfiguration),
  )
}

export async function deserializeCreateAgenticBucket(output: OperationOutput): Promise<CreateAgenticBucketResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

// --- DeleteAgenticBucket ---

export function serializeDeleteAgenticBucket(request: DeleteAgenticBucketRequest): OperationInput {
  return serializeEmpty(
    'DeleteAgenticBucket',
    'DELETE',
    request.bucket,
    ['agenticBucket'],
    request.headers,
    request.parameters,
    CONTENT_TYPE_DEFAULT,
  )
}

export async function deserializeDeleteAgenticBucket(output: OperationOutput): Promise<DeleteAgenticBucketResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

// --- GetAgenticBucket ---

/** Reads one `<AgenticBucketInfo>` root. */
function readAgenticBucketInfo(root: XmlNode): AgenticBucketInfo {
  return {
    name: textOf(root, 'Name'),
    owner: textOf(root, 'Owner'),
    region: textOf(root, 'Region'),
    storageClass: textOf(root, 'StorageClass'),
    dataRedundancyType: textOf(root, 'DataRedundancyType'),
    status: textOf(root, 'Status'),
    bucketResourceType: textOf(root, 'BucketResourceType'),
    createTime: toDate(textOf(root, 'CreateTime')),
    acl: textOf(root, 'ACL'),
    publicAccessBlock: textOf(root, 'PublicAccessBlock'),
    serverSideEncryptionRule: readServerSideEncryptionRuleOf(root),
    versioning: textOf(root, 'Versioning'),
    bucketPolicy: textOf(root, 'BucketPolicy'),
  }
}

export function serializeGetAgenticBucket(request: GetAgenticBucketRequest): OperationInput {
  return serializeEmpty(
    'GetAgenticBucket',
    'GET',
    request.bucket,
    ['agenticBucket'],
    request.headers,
    request.parameters,
    CONTENT_TYPE_XML,
  )
}

export async function deserializeGetAgenticBucket(output: OperationOutput): Promise<GetAgenticBucketResult> {
  const common = resultCommon(output)
  const root = parseNamedRoot(output.body === undefined ? '' : await output.body.text(), 'AgenticBucketInfo')
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    agenticBucketInfo: readAgenticBucketInfo(root),
  }
}

// --- PutAgenticBucketStatus ---

function agenticBucketStatusXml(status: AgenticBucketStatus | undefined): string | undefined {
  if (status === undefined) return undefined
  const children: XmlNode[] = []
  if (status.status !== undefined) children.push(element('Status', status.status))
  if (children.length === 0) return undefined
  return rootOf('AgenticBucketStatus', children)
}

export function serializePutAgenticBucketStatus(request: PutAgenticBucketStatusRequest): OperationInput {
  const status = requireField(request.agenticBucketStatus, 'agenticBucketStatus')
  return serializeXmlBody(
    'PutAgenticBucketStatus',
    'PUT',
    request.bucket,
    ['agenticBucket', 'status'],
    request.headers,
    request.parameters,
    agenticBucketStatusXml(status),
  )
}

export async function deserializePutAgenticBucketStatus(
  output: OperationOutput,
): Promise<PutAgenticBucketStatusResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

// --- ListAgenticBuckets ---

export function serializeListAgenticBuckets(request: ListAgenticBucketsRequest): OperationInput {
  const parameters = agenticParameters(['agenticBucket'], request.parameters)
  setString(parameters, 'continuation-token', request.continuationToken)
  setNumber(parameters, 'max-keys', request.maxKeys)

  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, CONTENT_TYPE_XML)
  setDefaultContentMd5(headers)

  return {
    opName: 'ListAgenticBuckets',
    method: 'GET',
    headers,
    parameters,
    opMetadata: { subResource: ['agenticBucket'] },
  }
}

/** Reads one `<AgenticBucket>` summary. */
function readAgenticBucketSummary(node: XmlNode): AgenticBucketSummary {
  return {
    name: textOf(node, 'Name'),
    storageClass: textOf(node, 'StorageClass'),
    dataRedundancyType: textOf(node, 'DataRedundancyType'),
    createTime: toDate(textOf(node, 'CreateTime')),
  }
}

export async function deserializeListAgenticBuckets(output: OperationOutput): Promise<ListAgenticBucketsResult> {
  const common = resultCommon(output)
  const root = parseNamedRoot(output.body === undefined ? '' : await output.body.text(), 'ListAgenticBucketsResult')

  const buckets: AgenticBucketSummary[] = []
  const container = childOf(root, 'AgenticBuckets')
  if (container !== undefined) {
    for (const node of childrenOf(container, 'AgenticBucket')) buckets.push(readAgenticBucketSummary(node))
  }

  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    region: textOf(root, 'Region'),
    owner: textOf(root, 'Owner'),
    continuationToken: textOf(root, 'ContinuationToken'),
    nextContinuationToken: textOf(root, 'NextContinuationToken'),
    isTruncated: toBoolean(textOf(root, 'IsTruncated')),
    agenticBuckets: buckets.length > 0 ? buckets : undefined,
  }
}
