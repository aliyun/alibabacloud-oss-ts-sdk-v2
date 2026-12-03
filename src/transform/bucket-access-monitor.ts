import { DeserializationError } from '../error/types.js'
import type {
  AccessMonitorConfiguration,
  GetBucketAccessMonitorRequest,
  GetBucketAccessMonitorResult,
  PutBucketAccessMonitorRequest,
  PutBucketAccessMonitorResult,
} from '../models/bucket-access-monitor.js'
import type { OperationInput, OperationOutput } from '../types.js'
import { toBase64 } from '../utils/base64.js'
import { utf8Encode } from '../utils/bytes.js'
import { createHeaderFields } from '../utils/header-fields.js'
import { md5 } from '../utils/md5.js'
import { copyInto } from '../utils/record.js'
import { buildXml } from '../xml/build.js'
import type { XmlNode } from '../xml/parse.js'
import { parseXml, textOf } from '../xml/parse.js'
import { requireField, resultCommon, setContentTypeIfAbsent, setDefaultContentMd5 } from './common.js'

function queryParameters(parameters?: Record<string, string>): Record<string, string> {
  const query: Record<string, string> = { accessmonitor: '' }
  copyInto(query, parameters)
  return query
}

function configurationXml(configuration: AccessMonitorConfiguration): string {
  const children: XmlNode[] = []
  if (configuration.status !== undefined) {
    children.push({ name: 'Status', text: configuration.status, children: [] })
  }
  return buildXml({ name: 'AccessMonitorConfiguration', text: '', children })
}

export function serializePutBucketAccessMonitor(request: PutBucketAccessMonitorRequest): OperationInput {
  const bucket = requireField(request.bucket, 'bucket')
  const configuration = requireField(request.accessMonitorConfiguration, 'accessMonitorConfiguration')
  const body = configurationXml(configuration)

  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, 'application/xml')
  setDefaultContentMd5(headers, toBase64(md5(utf8Encode(body))))

  return {
    opName: 'PutBucketAccessMonitor',
    method: 'PUT',
    bucket,
    headers,
    parameters: queryParameters(request.parameters),
    body,
  }
}

export async function deserializePutBucketAccessMonitor(
  output: OperationOutput,
): Promise<PutBucketAccessMonitorResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetBucketAccessMonitor(request: GetBucketAccessMonitorRequest): OperationInput {
  const bucket = requireField(request.bucket, 'bucket')
  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, 'application/xml')
  setDefaultContentMd5(headers)
  return {
    opName: 'GetBucketAccessMonitor',
    method: 'GET',
    bucket,
    headers,
    parameters: queryParameters(request.parameters),
  }
}

export async function deserializeGetBucketAccessMonitor(
  output: OperationOutput,
): Promise<GetBucketAccessMonitorResult> {
  const common = resultCommon(output)
  const text = output.body === undefined ? '' : await output.body.text()
  let root: XmlNode
  try {
    root = parseXml(text)
  } catch (err) {
    throw new DeserializationError('the response body is not XML', err instanceof Error ? err : undefined)
  }
  if (root.name !== 'AccessMonitorConfiguration') {
    throw new DeserializationError(
      'expected element type <AccessMonitorConfiguration> but have <' + root.name + '>',
    )
  }
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    accessMonitorConfiguration: { status: textOf(root, 'Status') },
  }
}
