import type { VersioningConfiguration } from '../../models/bucket-versioning.js'
import type {
  GetAgenticBucketVersioningRequest,
  GetAgenticBucketVersioningResult,
  PutAgenticBucketVersioningRequest,
  PutAgenticBucketVersioningResult,
} from '../models/agentic-bucket-versioning.js'
import { requireField, resultCommon } from '../../transform/common.js'
import type { OperationInput, OperationOutput } from '../../types.js'
import type { XmlNode } from '../../xml/parse.js'
import { textOf } from '../../xml/parse.js'
import { CONTENT_TYPE_XML, element, parseNamedRoot, rootOf, serializeEmpty, serializeXmlBody } from './common.js'

// --- Agentic bucket versioning ---

function versioningConfigurationXml(config?: VersioningConfiguration): string | undefined {
  if (config === undefined) return undefined
  const children: XmlNode[] = []
  if (config.status !== undefined) children.push(element('Status', config.status))
  if (children.length === 0) return undefined
  return rootOf('VersioningConfiguration', children)
}

export function serializePutAgenticBucketVersioning(request: PutAgenticBucketVersioningRequest): OperationInput {
  const config = requireField(request.versioningConfiguration, 'versioningConfiguration')
  return serializeXmlBody(
    'PutAgenticBucketVersioning',
    'PUT',
    request.bucket,
    ['agenticBucket', 'versioning'],
    request.headers,
    request.parameters,
    versioningConfigurationXml(config),
  )
}

export async function deserializePutAgenticBucketVersioning(
  output: OperationOutput,
): Promise<PutAgenticBucketVersioningResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetAgenticBucketVersioning(request: GetAgenticBucketVersioningRequest): OperationInput {
  return serializeEmpty(
    'GetAgenticBucketVersioning',
    'GET',
    request.bucket,
    ['agenticBucket', 'versioning'],
    request.headers,
    request.parameters,
    CONTENT_TYPE_XML,
  )
}

export async function deserializeGetAgenticBucketVersioning(
  output: OperationOutput,
): Promise<GetAgenticBucketVersioningResult> {
  const common = resultCommon(output)
  const root = parseNamedRoot(output.body === undefined ? '' : await output.body.text(), 'VersioningConfiguration')
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    versioningConfiguration: { status: textOf(root, 'Status') },
  }
}
