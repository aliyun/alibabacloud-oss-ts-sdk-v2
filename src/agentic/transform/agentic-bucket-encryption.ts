import type {
  DeleteAgenticBucketEncryptionRequest,
  DeleteAgenticBucketEncryptionResult,
  GetAgenticBucketEncryptionRequest,
  GetAgenticBucketEncryptionResult,
  PutAgenticBucketEncryptionRequest,
  PutAgenticBucketEncryptionResult,
} from '../models/agentic-bucket-encryption.js'
import { requireField, resultCommon } from '../../transform/common.js'
import type { OperationInput, OperationOutput } from '../../types.js'
import {
  CONTENT_TYPE_XML,
  parseNamedRoot,
  readEncryptionRule,
  serializeEmpty,
  serializeXmlBody,
  serverSideEncryptionRuleXml,
} from './common.js'

// --- Agentic bucket encryption ---

export function serializePutAgenticBucketEncryption(request: PutAgenticBucketEncryptionRequest): OperationInput {
  const rule = requireField(request.serverSideEncryptionRule, 'serverSideEncryptionRule')
  return serializeXmlBody(
    'PutAgenticBucketEncryption',
    'PUT',
    request.bucket,
    ['agenticBucket', 'encryption'],
    request.headers,
    request.parameters,
    serverSideEncryptionRuleXml(rule),
  )
}

export async function deserializePutAgenticBucketEncryption(
  output: OperationOutput,
): Promise<PutAgenticBucketEncryptionResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetAgenticBucketEncryption(request: GetAgenticBucketEncryptionRequest): OperationInput {
  return serializeEmpty(
    'GetAgenticBucketEncryption',
    'GET',
    request.bucket,
    ['agenticBucket', 'encryption'],
    request.headers,
    request.parameters,
    CONTENT_TYPE_XML,
  )
}

export async function deserializeGetAgenticBucketEncryption(
  output: OperationOutput,
): Promise<GetAgenticBucketEncryptionResult> {
  const common = resultCommon(output)
  const root = parseNamedRoot(output.body === undefined ? '' : await output.body.text(), 'ServerSideEncryptionRule')
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    serverSideEncryptionRule: readEncryptionRule(root),
  }
}

export function serializeDeleteAgenticBucketEncryption(
  request: DeleteAgenticBucketEncryptionRequest,
): OperationInput {
  return serializeEmpty(
    'DeleteAgenticBucketEncryption',
    'DELETE',
    request.bucket,
    ['agenticBucket', 'encryption'],
    request.headers,
    request.parameters,
    CONTENT_TYPE_XML,
  )
}

export async function deserializeDeleteAgenticBucketEncryption(
  output: OperationOutput,
): Promise<DeleteAgenticBucketEncryptionResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}
