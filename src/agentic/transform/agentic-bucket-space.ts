import type {
  BucketSpaceSummary,
  ListBucketSpacesRequest,
  ListBucketSpacesResult,
} from '../models/agentic-bucket-space.js'
import {
  requireField,
  resultCommon,
  setContentTypeIfAbsent,
  setDefaultContentMd5,
  setNumber,
  setString,
  toBoolean,
  toDate,
  toNumber,
} from '../../transform/common.js'
import type { OperationInput, OperationOutput } from '../../types.js'
import { createHeaderFields } from '../../utils/header-fields.js'
import type { XmlNode } from '../../xml/parse.js'
import { childOf, childrenOf, textOf } from '../../xml/parse.js'
import { CONTENT_TYPE_XML, agenticParameters, parseNamedRoot, readOwnerOf } from './common.js'

// --- ListBucketSpaces ---

export function serializeListBucketSpaces(request: ListBucketSpacesRequest): OperationInput {
  const named = requireField(request.bucket, 'bucket')

  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, CONTENT_TYPE_XML)
  setDefaultContentMd5(headers)

  const parameters = agenticParameters(['agenticBucket', 'bucketSpace'], request.parameters)
  setString(parameters, 'prefix', request.prefix)
  setString(parameters, 'continuation-token', request.continuationToken)
  setString(parameters, 'start-after', request.startAfter)
  setNumber(parameters, 'max-keys', request.maxKeys)

  return {
    opName: 'ListBucketSpaces',
    method: 'GET',
    bucket: named,
    headers,
    parameters,
    opMetadata: { subResource: ['agenticBucket', 'bucketSpace'] },
  }
}

/** Reads one `<BucketSpace>` summary. */
function readBucketSpaceSummary(node: XmlNode): BucketSpaceSummary {
  return {
    name: textOf(node, 'Name'),
    location: textOf(node, 'Location'),
    creationDate: toDate(textOf(node, 'CreationDate')),
    storageClass: textOf(node, 'StorageClass'),
  }
}

export async function deserializeListBucketSpaces(output: OperationOutput): Promise<ListBucketSpacesResult> {
  const common = resultCommon(output)
  const root = parseNamedRoot(output.body === undefined ? '' : await output.body.text(), 'ListBucketSpacesResult')

  const spaces: BucketSpaceSummary[] = []
  const container = childOf(root, 'BucketSpaces')
  if (container !== undefined) {
    for (const node of childrenOf(container, 'BucketSpace')) spaces.push(readBucketSpaceSummary(node))
  }

  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    owner: readOwnerOf(root),
    bucketSpaces: spaces.length > 0 ? spaces : undefined,
    prefix: textOf(root, 'Prefix'),
    maxKeys: toNumber(textOf(root, 'MaxKeys')),
    continuationToken: textOf(root, 'ContinuationToken'),
    nextContinuationToken: textOf(root, 'NextContinuationToken'),
    startAfter: textOf(root, 'StartAfter'),
    isTruncated: toBoolean(textOf(root, 'IsTruncated')),
  }
}
