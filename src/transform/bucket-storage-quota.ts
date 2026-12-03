import { DeserializationError } from '../error/types.js'
import type {
  DeleteBucketStorageQuotaRequest,
  DeleteBucketStorageQuotaResult,
  GetBucketStorageQuotaRequest,
  GetBucketStorageQuotaResult,
  PutBucketStorageQuotaRequest,
  PutBucketStorageQuotaResult,
  QuotaConfiguration,
} from '../models/bucket-storage-quota.js'
import type { OperationInput, OperationOutput } from '../types.js'
import { toBase64 } from '../utils/base64.js'
import { utf8Encode } from '../utils/bytes.js'
import { createHeaderFields } from '../utils/header-fields.js'
import { md5 } from '../utils/md5.js'
import { copyInto } from '../utils/record.js'
import { buildXml } from '../xml/build.js'
import type { XmlNode } from '../xml/parse.js'
import { parseXml, textOf } from '../xml/parse.js'
import {
  requireField,
  resultCommon,
  setContentTypeIfAbsent,
  setDefaultContentMd5,
  toNumber,
} from './common.js'

function queryParameters(parameters?: Record<string, string>): Record<string, string> {
  const query: Record<string, string> = { quota: '' }
  copyInto(query, parameters)
  return query
}

function configurationXml(configuration: QuotaConfiguration): string {
  const children: XmlNode[] = []
  if (configuration.storageQuota !== undefined) {
    children.push({ name: 'StorageQuota', text: String(configuration.storageQuota), children: [] })
  }
  if (configuration.mode !== undefined) {
    children.push({ name: 'Mode', text: configuration.mode, children: [] })
  }
  if (configuration.currentUsage !== undefined) {
    children.push({ name: 'CurrentUsage', text: String(configuration.currentUsage), children: [] })
  }
  return buildXml({ name: 'QuotaConfiguration', text: '', children })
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

export function serializePutBucketStorageQuota(request: PutBucketStorageQuotaRequest): OperationInput {
  const bucket = requireField(request.bucket, 'bucket')
  const configuration = requireField(request.quotaConfiguration, 'quotaConfiguration')
  const body = configurationXml(configuration)

  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, 'application/xml')
  setDefaultContentMd5(headers, toBase64(md5(utf8Encode(body))))

  return {
    opName: 'PutBucketStorageQuota',
    method: 'PUT',
    bucket,
    headers,
    parameters: queryParameters(request.parameters),
    body,
  }
}

export async function deserializePutBucketStorageQuota(
  output: OperationOutput,
): Promise<PutBucketStorageQuotaResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetBucketStorageQuota(request: GetBucketStorageQuotaRequest): OperationInput {
  return serializeEmpty('GetBucketStorageQuota', 'GET', request.bucket, request.headers, request.parameters)
}

export async function deserializeGetBucketStorageQuota(
  output: OperationOutput,
): Promise<GetBucketStorageQuotaResult> {
  const common = resultCommon(output)
  const text = output.body === undefined ? '' : await output.body.text()
  let root: XmlNode
  try {
    root = parseXml(text)
  } catch (err) {
    throw new DeserializationError('the response body is not XML', err instanceof Error ? err : undefined)
  }
  if (root.name !== 'QuotaConfiguration') {
    throw new DeserializationError(
      'expected element type <QuotaConfiguration> but have <' + root.name + '>',
    )
  }
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    quotaConfiguration: {
      storageQuota: toNumber(textOf(root, 'StorageQuota')),
      mode: textOf(root, 'Mode'),
      currentUsage: toNumber(textOf(root, 'CurrentUsage')),
    },
  }
}

export function serializeDeleteBucketStorageQuota(request: DeleteBucketStorageQuotaRequest): OperationInput {
  return serializeEmpty(
    'DeleteBucketStorageQuota',
    'DELETE',
    request.bucket,
    request.headers,
    request.parameters,
  )
}

export async function deserializeDeleteBucketStorageQuota(
  output: OperationOutput,
): Promise<DeleteBucketStorageQuotaResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}
