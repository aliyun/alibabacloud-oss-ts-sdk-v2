import { DeserializationError } from '../error/types.js'
import type {
  ApplyServerSideEncryptionByDefault,
  BucketEncryptionRule,
  DeleteBucketEncryptionRequest,
  DeleteBucketEncryptionResult,
  GetBucketEncryptionRequest,
  GetBucketEncryptionResult,
  PutBucketEncryptionRequest,
  PutBucketEncryptionResult,
} from '../models/bucket-encryption.js'
import type { OperationInput, OperationOutput } from '../types.js'
import { toBase64 } from '../utils/base64.js'
import { utf8Encode } from '../utils/bytes.js'
import { createHeaderFields } from '../utils/header-fields.js'
import { md5 } from '../utils/md5.js'
import { copyInto } from '../utils/record.js'
import { buildXml } from '../xml/build.js'
import type { XmlNode } from '../xml/parse.js'
import { childOf, parseXml, textOf } from '../xml/parse.js'
import { requireField, resultCommon, setContentTypeIfAbsent, setDefaultContentMd5 } from './common.js'

function queryParameters(parameters?: Record<string, string>): Record<string, string> {
  const query: Record<string, string> = { encryption: '' }
  copyInto(query, parameters)
  return query
}

function ruleXml(rule: BucketEncryptionRule): string {
  const children: XmlNode[] = []
  const apply = rule.applyServerSideEncryptionByDefault
  if (apply !== undefined) {
    const applyChildren: XmlNode[] = []
    if (apply.sseAlgorithm !== undefined) {
      applyChildren.push({ name: 'SSEAlgorithm', text: apply.sseAlgorithm, children: [] })
    }
    if (apply.kmsMasterKeyId !== undefined) {
      applyChildren.push({ name: 'KMSMasterKeyID', text: apply.kmsMasterKeyId, children: [] })
    }
    if (apply.kmsDataEncryption !== undefined) {
      applyChildren.push({ name: 'KMSDataEncryption', text: apply.kmsDataEncryption, children: [] })
    }
    children.push({
      name: 'ApplyServerSideEncryptionByDefault',
      text: '',
      children: applyChildren,
    })
  }
  return buildXml({ name: 'ServerSideEncryptionRule', text: '', children })
}

function readApply(node: XmlNode): ApplyServerSideEncryptionByDefault {
  return {
    sseAlgorithm: textOf(node, 'SSEAlgorithm'),
    kmsMasterKeyId: textOf(node, 'KMSMasterKeyID'),
    kmsDataEncryption: textOf(node, 'KMSDataEncryption'),
  }
}

function serializeEmpty(
  opName: string,
  method: string,
  bucket: string | undefined,
  headers: Record<string, string> | undefined,
  parameters: Record<string, string> | undefined,
): OperationInput {
  const named = requireField(bucket, 'bucket')
  const bag = createHeaderFields(headers)
  setContentTypeIfAbsent(bag, 'application/xml')
  setDefaultContentMd5(bag)
  return { opName, method, bucket: named, headers: bag, parameters: queryParameters(parameters) }
}

export function serializePutBucketEncryption(request: PutBucketEncryptionRequest): OperationInput {
  const bucket = requireField(request.bucket, 'bucket')
  const rule = requireField(request.serverSideEncryptionRule, 'serverSideEncryptionRule')
  const body = ruleXml(rule)

  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, 'application/xml')
  setDefaultContentMd5(headers, toBase64(md5(utf8Encode(body))))

  return {
    opName: 'PutBucketEncryption',
    method: 'PUT',
    bucket,
    headers,
    parameters: queryParameters(request.parameters),
    body,
  }
}

export async function deserializePutBucketEncryption(
  output: OperationOutput,
): Promise<PutBucketEncryptionResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetBucketEncryption(request: GetBucketEncryptionRequest): OperationInput {
  return serializeEmpty(
    'GetBucketEncryption',
    'GET',
    request.bucket,
    request.headers,
    request.parameters,
  )
}

export async function deserializeGetBucketEncryption(
  output: OperationOutput,
): Promise<GetBucketEncryptionResult> {
  const common = resultCommon(output)
  const text = output.body === undefined ? '' : await output.body.text()
  let root: XmlNode
  try {
    root = parseXml(text)
  } catch (err) {
    throw new DeserializationError('the response body is not XML', err instanceof Error ? err : undefined)
  }
  if (root.name !== 'ServerSideEncryptionRule') {
    throw new DeserializationError(
      'expected element type <ServerSideEncryptionRule> but have <' + root.name + '>',
    )
  }
  const apply = childOf(root, 'ApplyServerSideEncryptionByDefault')
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    serverSideEncryptionRule: apply === undefined ? {} : { applyServerSideEncryptionByDefault: readApply(apply) },
  }
}

export function serializeDeleteBucketEncryption(request: DeleteBucketEncryptionRequest): OperationInput {
  return serializeEmpty(
    'DeleteBucketEncryption',
    'DELETE',
    request.bucket,
    request.headers,
    request.parameters,
  )
}

export async function deserializeDeleteBucketEncryption(
  output: OperationOutput,
): Promise<DeleteBucketEncryptionResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}
