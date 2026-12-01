import type {
  GetAgenticBucketAclRequest,
  GetAgenticBucketAclResult,
  PutAgenticBucketAclRequest,
  PutAgenticBucketAclResult,
} from '../models/agentic-bucket-acl.js'
import {
  requireField,
  resultCommon,
  setContentTypeIfAbsent,
  setDefaultContentMd5,
  setHeaderString,
} from '../../transform/common.js'
import type { OperationInput, OperationOutput } from '../../types.js'
import { createHeaderFields } from '../../utils/header-fields.js'
import { childOf, textOf } from '../../xml/parse.js'
import { CONTENT_TYPE_XML, agenticParameters, parseNamedRoot, readOwnerOf, serializeEmpty } from './common.js'

// --- Agentic bucket ACL ---

export function serializePutAgenticBucketAcl(request: PutAgenticBucketAclRequest): OperationInput {
  const acl = requireField(request.acl, 'acl')
  const named = requireField(request.bucket, 'bucket')

  const headers = createHeaderFields(request.headers)
  setHeaderString(headers, 'x-oss-acl', acl)
  setContentTypeIfAbsent(headers, CONTENT_TYPE_XML)
  setDefaultContentMd5(headers)

  return {
    opName: 'PutAgenticBucketAcl',
    method: 'PUT',
    bucket: named,
    headers,
    parameters: agenticParameters(['agenticBucket', 'acl'], request.parameters),
    opMetadata: { subResource: ['agenticBucket', 'acl'] },
  }
}

export async function deserializePutAgenticBucketAcl(output: OperationOutput): Promise<PutAgenticBucketAclResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetAgenticBucketAcl(request: GetAgenticBucketAclRequest): OperationInput {
  return serializeEmpty(
    'GetAgenticBucketAcl',
    'GET',
    request.bucket,
    ['agenticBucket', 'acl'],
    request.headers,
    request.parameters,
    CONTENT_TYPE_XML,
  )
}

export async function deserializeGetAgenticBucketAcl(output: OperationOutput): Promise<GetAgenticBucketAclResult> {
  const common = resultCommon(output)
  const root = parseNamedRoot(output.body === undefined ? '' : await output.body.text(), 'AccessControlPolicy')
  const accessControlList = childOf(root, 'AccessControlList')
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    acl: accessControlList === undefined ? undefined : textOf(accessControlList, 'Grant'),
    owner: readOwnerOf(root),
  }
}
