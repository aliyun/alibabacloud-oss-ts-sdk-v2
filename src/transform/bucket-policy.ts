import { DeserializationError } from '../error/types.js'
import type {
  DeleteBucketPolicyRequest,
  DeleteBucketPolicyResult,
  GetBucketPolicyRequest,
  GetBucketPolicyResult,
  GetBucketPolicyStatusRequest,
  GetBucketPolicyStatusResult,
  PutBucketPolicyRequest,
  PutBucketPolicyResult,
} from '../models/bucket-policy.js'
import type { OperationInput, OperationOutput } from '../types.js'
import { toBase64 } from '../utils/base64.js'
import { utf8Encode } from '../utils/bytes.js'
import { createHeaderFields } from '../utils/header-fields.js'
import { md5 } from '../utils/md5.js'
import { copyInto } from '../utils/record.js'
import type { XmlNode } from '../xml/parse.js'
import { parseXml, textOf } from '../xml/parse.js'
import {
  requireField,
  resultCommon,
  setContentTypeIfAbsent,
  setDefaultContentMd5,
  toBoolean,
} from './common.js'

function queryParameters(name: string, parameters?: Record<string, string>): Record<string, string> {
  const query: Record<string, string> = { [name]: '' }
  copyInto(query, parameters)
  return query
}

function serializeEmpty(
  opName: string,
  method: string,
  bucket: string | undefined,
  subResource: string,
  headers: Record<string, string> | undefined,
  parameters: Record<string, string> | undefined,
): OperationInput {
  const named = requireField(bucket, 'bucket')
  const bag = createHeaderFields(headers)
  setContentTypeIfAbsent(bag, 'application/xml')
  setDefaultContentMd5(bag)
  return { opName, method, bucket: named, headers: bag, parameters: queryParameters(subResource, parameters) }
}

export function serializePutBucketPolicy(request: PutBucketPolicyRequest): OperationInput {
  const bucket = requireField(request.bucket, 'bucket')
  const body = requireField(request.body, 'body')

  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, 'application/json')
  setDefaultContentMd5(headers, toBase64(md5(utf8Encode(body))))

  return {
    opName: 'PutBucketPolicy',
    method: 'PUT',
    bucket,
    headers,
    parameters: queryParameters('policy', request.parameters),
    body,
  }
}

export async function deserializePutBucketPolicy(output: OperationOutput): Promise<PutBucketPolicyResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetBucketPolicy(request: GetBucketPolicyRequest): OperationInput {
  return serializeEmpty(
    'GetBucketPolicy',
    'GET',
    request.bucket,
    'policy',
    request.headers,
    request.parameters,
  )
}

export async function deserializeGetBucketPolicy(output: OperationOutput): Promise<GetBucketPolicyResult> {
  const common = resultCommon(output)
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    body: output.body === undefined ? '' : await output.body.text(),
  }
}

export function serializeDeleteBucketPolicy(request: DeleteBucketPolicyRequest): OperationInput {
  return serializeEmpty(
    'DeleteBucketPolicy',
    'DELETE',
    request.bucket,
    'policy',
    request.headers,
    request.parameters,
  )
}

export async function deserializeDeleteBucketPolicy(
  output: OperationOutput,
): Promise<DeleteBucketPolicyResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetBucketPolicyStatus(request: GetBucketPolicyStatusRequest): OperationInput {
  return serializeEmpty(
    'GetBucketPolicyStatus',
    'GET',
    request.bucket,
    'policyStatus',
    request.headers,
    request.parameters,
  )
}

export async function deserializeGetBucketPolicyStatus(
  output: OperationOutput,
): Promise<GetBucketPolicyStatusResult> {
  const common = resultCommon(output)
  const text = output.body === undefined ? '' : await output.body.text()
  let root: XmlNode
  try {
    root = parseXml(text)
  } catch (err) {
    throw new DeserializationError('the response body is not XML', err instanceof Error ? err : undefined)
  }
  if (root.name !== 'PolicyStatus') {
    throw new DeserializationError('expected element type <PolicyStatus> but have <' + root.name + '>')
  }
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    policyStatus: { isPublic: toBoolean(textOf(root, 'IsPublic')) },
  }
}
