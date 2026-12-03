import { DeserializationError } from '../error/types.js'
import type {
  DeleteBucketPublicAccessBlockRequest,
  DeleteBucketPublicAccessBlockResult,
  GetBucketPublicAccessBlockRequest,
  GetBucketPublicAccessBlockResult,
  PublicAccessBlockConfiguration,
  PutBucketPublicAccessBlockRequest,
  PutBucketPublicAccessBlockResult,
} from '../models/bucket-public-access-block.js'
import type { OperationInput, OperationOutput } from '../types.js'
import { toBase64 } from '../utils/base64.js'
import { utf8Encode } from '../utils/bytes.js'
import { createHeaderFields } from '../utils/header-fields.js'
import { md5 } from '../utils/md5.js'
import { copyInto } from '../utils/record.js'
import { buildXml } from '../xml/build.js'
import type { XmlNode } from '../xml/parse.js'
import { parseXml, textOf } from '../xml/parse.js'
import { requireField, resultCommon, setContentTypeIfAbsent, setDefaultContentMd5, toBoolean } from './common.js'

function queryParameters(parameters?: Record<string, string>): Record<string, string> {
  const query: Record<string, string> = { publicAccessBlock: '' }
  copyInto(query, parameters)
  return query
}

function configurationXml(configuration: PublicAccessBlockConfiguration): string {
  const children: XmlNode[] = []
  if (configuration.blockPublicAccess !== undefined) {
    children.push({ name: 'BlockPublicAccess', text: configuration.blockPublicAccess ? 'true' : 'false', children: [] })
  }
  return buildXml({ name: 'PublicAccessBlockConfiguration', text: '', children })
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

  const query = queryParameters(parameters)
  return { opName, method, bucket: named, headers: bag, parameters: query }
}

function serializeConfiguration(
  opName: string,
  bucket: string | undefined,
  headers: Record<string, string> | undefined,
  parameters: Record<string, string> | undefined,
  body: string,
): OperationInput {
  const named = requireField(bucket, 'bucket')
  const bag = createHeaderFields(headers)
  setContentTypeIfAbsent(bag, 'application/xml')
  setDefaultContentMd5(bag, toBase64(md5(utf8Encode(body))))

  const query = queryParameters(parameters)
  return { opName, method: 'PUT', bucket: named, headers: bag, parameters: query, body }
}

export function serializePutBucketPublicAccessBlock(
  request: PutBucketPublicAccessBlockRequest,
): OperationInput {
  const configuration = requireField(request.publicAccessBlockConfiguration, 'publicAccessBlockConfiguration')
  return serializeConfiguration(
    'PutBucketPublicAccessBlock',
    request.bucket,
    request.headers,
    request.parameters,
    configurationXml(configuration),
  )
}

export async function deserializePutBucketPublicAccessBlock(
  output: OperationOutput,
): Promise<PutBucketPublicAccessBlockResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetBucketPublicAccessBlock(
  request: GetBucketPublicAccessBlockRequest,
): OperationInput {
  return serializeEmpty('GetBucketPublicAccessBlock', 'GET', request.bucket, request.headers, request.parameters)
}

export async function deserializeGetBucketPublicAccessBlock(
  output: OperationOutput,
): Promise<GetBucketPublicAccessBlockResult> {
  const common = resultCommon(output)
  const text = output.body === undefined ? '' : await output.body.text()
  let root: XmlNode
  try {
    root = parseXml(text)
  } catch (err) {
    throw new DeserializationError('the response body is not XML', err instanceof Error ? err : undefined)
  }
  if (root.name !== 'PublicAccessBlockConfiguration') {
    throw new DeserializationError(
      'expected element type <PublicAccessBlockConfiguration> but have <' + root.name + '>',
    )
  }
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    publicAccessBlockConfiguration: { blockPublicAccess: toBoolean(textOf(root, 'BlockPublicAccess')) },
  }
}

export function serializeDeleteBucketPublicAccessBlock(
  request: DeleteBucketPublicAccessBlockRequest,
): OperationInput {
  return serializeEmpty('DeleteBucketPublicAccessBlock', 'DELETE', request.bucket, request.headers, request.parameters)
}

export async function deserializeDeleteBucketPublicAccessBlock(
  output: OperationOutput,
): Promise<DeleteBucketPublicAccessBlockResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}
