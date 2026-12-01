import type {
  DeleteAgenticBucketPublicAccessBlockRequest,
  DeleteAgenticBucketPublicAccessBlockResult,
  GetAgenticBucketPublicAccessBlockRequest,
  GetAgenticBucketPublicAccessBlockResult,
  PublicAccessBlockConfiguration,
  PutAgenticBucketPublicAccessBlockRequest,
  PutAgenticBucketPublicAccessBlockResult,
} from '../models/agentic-bucket-public-access-block.js'
import { requireField, resultCommon, toBoolean } from '../../transform/common.js'
import type { OperationInput, OperationOutput } from '../../types.js'
import type { XmlNode } from '../../xml/parse.js'
import { textOf } from '../../xml/parse.js'
import {
  CONTENT_TYPE_XML,
  element,
  parseNamedRoot,
  rootOf,
  serializeEmpty,
  serializeXmlBody,
} from './common.js'

// --- Agentic bucket Block Public Access ---

function publicAccessBlockConfigurationXml(config?: PublicAccessBlockConfiguration): string | undefined {
  if (config === undefined) return undefined
  const children: XmlNode[] = []
  if (config.blockPublicAccess !== undefined) {
    children.push(element('BlockPublicAccess', config.blockPublicAccess ? 'true' : 'false'))
  }
  if (children.length === 0) return undefined
  return rootOf('PublicAccessBlockConfiguration', children)
}

export function serializePutAgenticBucketPublicAccessBlock(
  request: PutAgenticBucketPublicAccessBlockRequest,
): OperationInput {
  const config = requireField(request.publicAccessBlockConfiguration, 'publicAccessBlockConfiguration')
  return serializeXmlBody(
    'PutAgenticBucketPublicAccessBlock',
    'PUT',
    request.bucket,
    ['agenticBucket', 'publicAccessBlock'],
    request.headers,
    request.parameters,
    publicAccessBlockConfigurationXml(config),
  )
}

export async function deserializePutAgenticBucketPublicAccessBlock(
  output: OperationOutput,
): Promise<PutAgenticBucketPublicAccessBlockResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetAgenticBucketPublicAccessBlock(
  request: GetAgenticBucketPublicAccessBlockRequest,
): OperationInput {
  return serializeEmpty(
    'GetAgenticBucketPublicAccessBlock',
    'GET',
    request.bucket,
    ['agenticBucket', 'publicAccessBlock'],
    request.headers,
    request.parameters,
    CONTENT_TYPE_XML,
  )
}

export async function deserializeGetAgenticBucketPublicAccessBlock(
  output: OperationOutput,
): Promise<GetAgenticBucketPublicAccessBlockResult> {
  const common = resultCommon(output)
  const root = parseNamedRoot(
    output.body === undefined ? '' : await output.body.text(),
    'PublicAccessBlockConfiguration',
  )
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    publicAccessBlockConfiguration: { blockPublicAccess: toBoolean(textOf(root, 'BlockPublicAccess')) },
  }
}

export function serializeDeleteAgenticBucketPublicAccessBlock(
  request: DeleteAgenticBucketPublicAccessBlockRequest,
): OperationInput {
  return serializeEmpty(
    'DeleteAgenticBucketPublicAccessBlock',
    'DELETE',
    request.bucket,
    ['agenticBucket', 'publicAccessBlock'],
    request.headers,
    request.parameters,
    CONTENT_TYPE_XML,
  )
}

export async function deserializeDeleteAgenticBucketPublicAccessBlock(
  output: OperationOutput,
): Promise<DeleteAgenticBucketPublicAccessBlockResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}
