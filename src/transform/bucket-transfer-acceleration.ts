import { DeserializationError } from '../error/types.js'
import type {
  GetBucketTransferAccelerationRequest,
  GetBucketTransferAccelerationResult,
  PutBucketTransferAccelerationRequest,
  PutBucketTransferAccelerationResult,
  TransferAccelerationConfiguration,
} from '../models/bucket-transfer-acceleration.js'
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
  toBoolean,
} from './common.js'

function queryParameters(parameters?: Record<string, string>): Record<string, string> {
  const query: Record<string, string> = { transferAcceleration: '' }
  copyInto(query, parameters)
  return query
}

function configurationXml(configuration: TransferAccelerationConfiguration): string {
  const children: XmlNode[] = []
  if (configuration.enabled !== undefined) {
    children.push({ name: 'Enabled', text: String(configuration.enabled), children: [] })
  }
  return buildXml({ name: 'TransferAccelerationConfiguration', text: '', children })
}

export function serializePutBucketTransferAcceleration(
  request: PutBucketTransferAccelerationRequest,
): OperationInput {
  const bucket = requireField(request.bucket, 'bucket')
  const configuration = requireField(
    request.transferAccelerationConfiguration,
    'transferAccelerationConfiguration',
  )
  const body = configurationXml(configuration)

  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, 'application/xml')
  setDefaultContentMd5(headers, toBase64(md5(utf8Encode(body))))

  return {
    opName: 'PutBucketTransferAcceleration',
    method: 'PUT',
    bucket,
    headers,
    parameters: queryParameters(request.parameters),
    body,
  }
}

export async function deserializePutBucketTransferAcceleration(
  output: OperationOutput,
): Promise<PutBucketTransferAccelerationResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetBucketTransferAcceleration(
  request: GetBucketTransferAccelerationRequest,
): OperationInput {
  const bucket = requireField(request.bucket, 'bucket')
  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, 'application/xml')
  setDefaultContentMd5(headers)
  return {
    opName: 'GetBucketTransferAcceleration',
    method: 'GET',
    bucket,
    headers,
    parameters: queryParameters(request.parameters),
  }
}

export async function deserializeGetBucketTransferAcceleration(
  output: OperationOutput,
): Promise<GetBucketTransferAccelerationResult> {
  const common = resultCommon(output)
  const text = output.body === undefined ? '' : await output.body.text()
  let root: XmlNode
  try {
    root = parseXml(text)
  } catch (err) {
    throw new DeserializationError('the response body is not XML', err instanceof Error ? err : undefined)
  }
  if (root.name !== 'TransferAccelerationConfiguration') {
    throw new DeserializationError(
      'expected element type <TransferAccelerationConfiguration> but have <' + root.name + '>',
    )
  }
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    transferAccelerationConfiguration: { enabled: toBoolean(textOf(root, 'Enabled')) },
  }
}
