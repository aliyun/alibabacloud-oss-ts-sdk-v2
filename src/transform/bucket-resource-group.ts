import { DeserializationError } from '../error/types.js'
import type {
  BucketResourceGroupConfiguration,
  GetBucketResourceGroupRequest,
  GetBucketResourceGroupResult,
  PutBucketResourceGroupRequest,
  PutBucketResourceGroupResult,
} from '../models/bucket-resource-group.js'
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
  const query: Record<string, string> = { resourceGroup: '' }
  copyInto(query, parameters)
  return query
}

function configurationXml(configuration: BucketResourceGroupConfiguration): string {
  const children: XmlNode[] = []
  if (configuration.resourceGroupId !== undefined) {
    children.push({ name: 'ResourceGroupId', text: configuration.resourceGroupId, children: [] })
  }
  return buildXml({ name: 'BucketResourceGroupConfiguration', text: '', children })
}

export function serializePutBucketResourceGroup(request: PutBucketResourceGroupRequest): OperationInput {
  const bucket = requireField(request.bucket, 'bucket')
  const configuration = requireField(
    request.bucketResourceGroupConfiguration,
    'bucketResourceGroupConfiguration',
  )
  const body = configurationXml(configuration)

  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, 'application/xml')
  setDefaultContentMd5(headers, toBase64(md5(utf8Encode(body))))

  return {
    opName: 'PutBucketResourceGroup',
    method: 'PUT',
    bucket,
    headers,
    parameters: queryParameters(request.parameters),
    body,
  }
}

export async function deserializePutBucketResourceGroup(
  output: OperationOutput,
): Promise<PutBucketResourceGroupResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetBucketResourceGroup(request: GetBucketResourceGroupRequest): OperationInput {
  const bucket = requireField(request.bucket, 'bucket')
  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, 'application/xml')
  setDefaultContentMd5(headers)
  return {
    opName: 'GetBucketResourceGroup',
    method: 'GET',
    bucket,
    headers,
    parameters: queryParameters(request.parameters),
  }
}

export async function deserializeGetBucketResourceGroup(
  output: OperationOutput,
): Promise<GetBucketResourceGroupResult> {
  const common = resultCommon(output)
  const text = output.body === undefined ? '' : await output.body.text()
  let root: XmlNode
  try {
    root = parseXml(text)
  } catch (err) {
    throw new DeserializationError('the response body is not XML', err instanceof Error ? err : undefined)
  }
  if (root.name !== 'BucketResourceGroupConfiguration') {
    throw new DeserializationError(
      'expected element type <BucketResourceGroupConfiguration> but have <' + root.name + '>',
    )
  }
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    bucketResourceGroupConfiguration: { resourceGroupId: textOf(root, 'ResourceGroupId') },
  }
}
