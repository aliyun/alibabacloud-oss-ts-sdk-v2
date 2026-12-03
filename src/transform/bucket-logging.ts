import { DeserializationError } from '../error/types.js'
import type {
  BucketLoggingStatus,
  DeleteBucketLoggingRequest,
  DeleteBucketLoggingResult,
  GetBucketLoggingRequest,
  GetBucketLoggingResult,
  PutBucketLoggingRequest,
  PutBucketLoggingResult,
} from '../models/bucket-logging.js'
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
  const query: Record<string, string> = { logging: '' }
  copyInto(query, parameters)
  return query
}

function statusXml(status: BucketLoggingStatus): string {
  const children: XmlNode[] = []
  const enabled = status.loggingEnabled
  if (enabled !== undefined) {
    const enabledChildren: XmlNode[] = []
    if (enabled.targetBucket !== undefined) {
      enabledChildren.push({ name: 'TargetBucket', text: enabled.targetBucket, children: [] })
    }
    if (enabled.targetPrefix !== undefined) {
      enabledChildren.push({ name: 'TargetPrefix', text: enabled.targetPrefix, children: [] })
    }
    if (enabled.loggingRole !== undefined) {
      enabledChildren.push({ name: 'LoggingRole', text: enabled.loggingRole, children: [] })
    }
    children.push({ name: 'LoggingEnabled', text: '', children: enabledChildren })
  }
  return buildXml({ name: 'BucketLoggingStatus', text: '', children })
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

export function serializePutBucketLogging(request: PutBucketLoggingRequest): OperationInput {
  const bucket = requireField(request.bucket, 'bucket')
  const status = requireField(request.bucketLoggingStatus, 'bucketLoggingStatus')
  const body = statusXml(status)

  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, 'application/xml')
  setDefaultContentMd5(headers, toBase64(md5(utf8Encode(body))))

  return {
    opName: 'PutBucketLogging',
    method: 'PUT',
    bucket,
    headers,
    parameters: queryParameters(request.parameters),
    body,
  }
}

export async function deserializePutBucketLogging(output: OperationOutput): Promise<PutBucketLoggingResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetBucketLogging(request: GetBucketLoggingRequest): OperationInput {
  return serializeEmpty('GetBucketLogging', 'GET', request.bucket, request.headers, request.parameters)
}

export async function deserializeGetBucketLogging(output: OperationOutput): Promise<GetBucketLoggingResult> {
  const common = resultCommon(output)
  const text = output.body === undefined ? '' : await output.body.text()
  let root: XmlNode
  try {
    root = parseXml(text)
  } catch (err) {
    throw new DeserializationError('the response body is not XML', err instanceof Error ? err : undefined)
  }
  if (root.name !== 'BucketLoggingStatus') {
    throw new DeserializationError(
      'expected element type <BucketLoggingStatus> but have <' + root.name + '>',
    )
  }
  const enabled = childOf(root, 'LoggingEnabled')
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    bucketLoggingStatus:
      enabled === undefined
        ? {}
        : {
            loggingEnabled: {
              targetBucket: textOf(enabled, 'TargetBucket'),
              targetPrefix: textOf(enabled, 'TargetPrefix'),
              loggingRole: textOf(enabled, 'LoggingRole'),
            },
          },
  }
}

export function serializeDeleteBucketLogging(request: DeleteBucketLoggingRequest): OperationInput {
  return serializeEmpty('DeleteBucketLogging', 'DELETE', request.bucket, request.headers, request.parameters)
}

export async function deserializeDeleteBucketLogging(
  output: OperationOutput,
): Promise<DeleteBucketLoggingResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}
