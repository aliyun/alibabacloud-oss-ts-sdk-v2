import type {
  DeleteAgenticBucketPolicyRequest,
  DeleteAgenticBucketPolicyResult,
  GetAgenticBucketPolicyRequest,
  GetAgenticBucketPolicyResult,
  PutAgenticBucketPolicyRequest,
  PutAgenticBucketPolicyResult,
} from '../models/agentic-bucket-policy.js'
import type { RequestBody } from '../../transport/types.js'
import {
  requireField,
  resultCommon,
  setContentTypeIfAbsent,
  setDefaultContentMd5,
} from '../../transform/common.js'
import type { OperationInput, OperationOutput } from '../../types.js'
import { toBase64 } from '../../utils/base64.js'
import { utf8Encode } from '../../utils/bytes.js'
import { createHeaderFields } from '../../utils/header-fields.js'
import { md5 } from '../../utils/md5.js'
import { CONTENT_TYPE_JSON, CONTENT_TYPE_XML, agenticParameters, serializeEmpty } from './common.js'

// --- Agentic bucket policy ---

/** The `Content-MD5` of a body already in memory; a streamed body carries none. */
function contentMd5Of(body: RequestBody | undefined): string | undefined {
  if (body === undefined) return undefined
  if (typeof body === 'string') return toBase64(md5(utf8Encode(body)))
  if (body instanceof Uint8Array) return toBase64(md5(body))
  return undefined
}

export function serializePutAgenticBucketPolicy(request: PutAgenticBucketPolicyRequest): OperationInput {
  const named = requireField(request.bucket, 'bucket')
  const body = requireField(request.body, 'body')

  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, CONTENT_TYPE_JSON)
  setDefaultContentMd5(headers, contentMd5Of(body))

  return {
    opName: 'PutAgenticBucketPolicy',
    method: 'PUT',
    bucket: named,
    headers,
    parameters: agenticParameters(['agenticBucket', 'policy'], request.parameters),
    body,
    opMetadata: { subResource: ['agenticBucket', 'policy'] },
  }
}

export async function deserializePutAgenticBucketPolicy(
  output: OperationOutput,
): Promise<PutAgenticBucketPolicyResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetAgenticBucketPolicy(request: GetAgenticBucketPolicyRequest): OperationInput {
  return serializeEmpty(
    'GetAgenticBucketPolicy',
    'GET',
    request.bucket,
    ['agenticBucket', 'policy'],
    request.headers,
    request.parameters,
    CONTENT_TYPE_XML,
  )
}

export async function deserializeGetAgenticBucketPolicy(
  output: OperationOutput,
): Promise<GetAgenticBucketPolicyResult> {
  const common = resultCommon(output)
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    policy: output.body === undefined ? '' : await output.body.text(),
  }
}

export function serializeDeleteAgenticBucketPolicy(request: DeleteAgenticBucketPolicyRequest): OperationInput {
  return serializeEmpty(
    'DeleteAgenticBucketPolicy',
    'DELETE',
    request.bucket,
    ['agenticBucket', 'policy'],
    request.headers,
    request.parameters,
    CONTENT_TYPE_XML,
  )
}

export async function deserializeDeleteAgenticBucketPolicy(
  output: OperationOutput,
): Promise<DeleteAgenticBucketPolicyResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}
