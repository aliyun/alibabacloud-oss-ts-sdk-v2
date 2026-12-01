import type {
  DeleteAgenticBucketStorageQuotaRequest,
  DeleteAgenticBucketStorageQuotaResult,
  GetAgenticBucketStorageQuotaRequest,
  GetAgenticBucketStorageQuotaResult,
  PutAgenticBucketStorageQuotaRequest,
  PutAgenticBucketStorageQuotaResult,
  QuotaConfiguration,
} from '../models/agentic-bucket-quota.js'
import { requireField, resultCommon, toNumber } from '../../transform/common.js'
import type { OperationInput, OperationOutput } from '../../types.js'
import type { XmlNode } from '../../xml/parse.js'
import { textOf } from '../../xml/parse.js'
import { CONTENT_TYPE_XML, element, parseNamedRoot, rootOf, serializeEmpty, serializeXmlBody } from './common.js'

// --- Agentic bucket storage quota ---

function quotaConfigurationXml(config?: QuotaConfiguration): string | undefined {
  if (config === undefined) return undefined
  const children: XmlNode[] = []
  if (config.storageQuota !== undefined) children.push(element('StorageQuota', String(config.storageQuota)))
  if (config.mode !== undefined) children.push(element('Mode', config.mode))
  if (children.length === 0) return undefined
  return rootOf('QuotaConfiguration', children)
}

export function serializePutAgenticBucketStorageQuota(
  request: PutAgenticBucketStorageQuotaRequest,
): OperationInput {
  const config = requireField(request.quotaConfiguration, 'quotaConfiguration')
  return serializeXmlBody(
    'PutAgenticBucketStorageQuota',
    'PUT',
    request.bucket,
    ['agenticBucket', 'quota'],
    request.headers,
    request.parameters,
    quotaConfigurationXml(config),
  )
}

export async function deserializePutAgenticBucketStorageQuota(
  output: OperationOutput,
): Promise<PutAgenticBucketStorageQuotaResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

function readQuotaConfiguration(root: XmlNode): QuotaConfiguration {
  return {
    storageQuota: toNumber(textOf(root, 'StorageQuota')),
    mode: textOf(root, 'Mode'),
    currentUsage: toNumber(textOf(root, 'CurrentUsage')),
  }
}

export function serializeGetAgenticBucketStorageQuota(
  request: GetAgenticBucketStorageQuotaRequest,
): OperationInput {
  return serializeEmpty(
    'GetAgenticBucketStorageQuota',
    'GET',
    request.bucket,
    ['agenticBucket', 'quota'],
    request.headers,
    request.parameters,
    CONTENT_TYPE_XML,
  )
}

export async function deserializeGetAgenticBucketStorageQuota(
  output: OperationOutput,
): Promise<GetAgenticBucketStorageQuotaResult> {
  const common = resultCommon(output)
  const root = parseNamedRoot(output.body === undefined ? '' : await output.body.text(), 'QuotaConfiguration')
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    quotaConfiguration: readQuotaConfiguration(root),
  }
}

export function serializeDeleteAgenticBucketStorageQuota(
  request: DeleteAgenticBucketStorageQuotaRequest,
): OperationInput {
  return serializeEmpty(
    'DeleteAgenticBucketStorageQuota',
    'DELETE',
    request.bucket,
    ['agenticBucket', 'quota'],
    request.headers,
    request.parameters,
    CONTENT_TYPE_XML,
  )
}

export async function deserializeDeleteAgenticBucketStorageQuota(
  output: OperationOutput,
): Promise<DeleteAgenticBucketStorageQuotaResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}
