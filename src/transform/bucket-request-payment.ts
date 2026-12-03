import { DeserializationError } from '../error/types.js'
import type {
  GetBucketRequestPaymentRequest,
  GetBucketRequestPaymentResult,
  PutBucketRequestPaymentRequest,
  PutBucketRequestPaymentResult,
  RequestPaymentConfiguration,
} from '../models/bucket-request-payment.js'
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
  const query: Record<string, string> = { requestPayment: '' }
  copyInto(query, parameters)
  return query
}

function configurationXml(configuration: RequestPaymentConfiguration): string {
  const children: XmlNode[] = []
  if (configuration.payer !== undefined) {
    children.push({ name: 'Payer', text: configuration.payer, children: [] })
  }
  return buildXml({ name: 'RequestPaymentConfiguration', text: '', children })
}

export function serializePutBucketRequestPayment(request: PutBucketRequestPaymentRequest): OperationInput {
  const bucket = requireField(request.bucket, 'bucket')
  const configuration = requireField(request.requestPaymentConfiguration, 'requestPaymentConfiguration')
  const body = configurationXml(configuration)

  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, 'application/xml')
  setDefaultContentMd5(headers, toBase64(md5(utf8Encode(body))))

  return {
    opName: 'PutBucketRequestPayment',
    method: 'PUT',
    bucket,
    headers,
    parameters: queryParameters(request.parameters),
    body,
  }
}

export async function deserializePutBucketRequestPayment(
  output: OperationOutput,
): Promise<PutBucketRequestPaymentResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetBucketRequestPayment(request: GetBucketRequestPaymentRequest): OperationInput {
  const bucket = requireField(request.bucket, 'bucket')
  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, 'application/xml')
  setDefaultContentMd5(headers)
  return {
    opName: 'GetBucketRequestPayment',
    method: 'GET',
    bucket,
    headers,
    parameters: queryParameters(request.parameters),
  }
}

export async function deserializeGetBucketRequestPayment(
  output: OperationOutput,
): Promise<GetBucketRequestPaymentResult> {
  const common = resultCommon(output)
  const text = output.body === undefined ? '' : await output.body.text()
  let root: XmlNode
  try {
    root = parseXml(text)
  } catch (err) {
    throw new DeserializationError('the response body is not XML', err instanceof Error ? err : undefined)
  }
  if (root.name !== 'RequestPaymentConfiguration') {
    throw new DeserializationError(
      'expected element type <RequestPaymentConfiguration> but have <' + root.name + '>',
    )
  }
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    requestPaymentConfiguration: { payer: textOf(root, 'Payer') },
  }
}
