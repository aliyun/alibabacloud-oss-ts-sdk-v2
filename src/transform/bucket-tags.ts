import { DeserializationError } from '../error/types.js'
import type {
  DeleteBucketTagsRequest,
  DeleteBucketTagsResult,
  GetBucketTagsRequest,
  GetBucketTagsResult,
  PutBucketTagsRequest,
  PutBucketTagsResult,
} from '../models/bucket-tags.js'
import type { Tag, Tagging } from '../models/object-tagging.js'
import type { OperationInput, OperationOutput } from '../types.js'
import { toBase64 } from '../utils/base64.js'
import { utf8Encode } from '../utils/bytes.js'
import { createHeaderFields } from '../utils/header-fields.js'
import { md5 } from '../utils/md5.js'
import { copyInto } from '../utils/record.js'
import { buildXml } from '../xml/build.js'
import type { XmlNode } from '../xml/parse.js'
import { childOf, childrenOf, parseXml, textOf } from '../xml/parse.js'
import { requireField, resultCommon, setContentTypeIfAbsent, setDefaultContentMd5 } from './common.js'

function taggingBodyXml(tagging: Tagging): string {
  const tagNodes: XmlNode[] = []
  for (const tag of tagging.tagSet?.tags ?? []) {
    const fields: XmlNode[] = []
    if (tag.key !== undefined) fields.push({ name: 'Key', text: tag.key, children: [] })
    if (tag.value !== undefined) fields.push({ name: 'Value', text: tag.value, children: [] })
    tagNodes.push({ name: 'Tag', text: '', children: fields })
  }
  const tagSet: XmlNode = { name: 'TagSet', text: '', children: tagNodes }
  return buildXml({ name: 'Tagging', text: '', children: [tagSet] })
}

function queryParameters(parameters?: Record<string, string>): Record<string, string> {
  const query: Record<string, string> = { tagging: '' }
  copyInto(query, parameters)
  return query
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

export function serializePutBucketTags(request: PutBucketTagsRequest): OperationInput {
  const tagging = requireField(request.tagging, 'tagging')
  const bucket = requireField(request.bucket, 'bucket')
  const body = taggingBodyXml(tagging)

  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, 'application/xml')
  setDefaultContentMd5(headers, toBase64(md5(utf8Encode(body))))

  return {
    opName: 'PutBucketTags',
    method: 'PUT',
    bucket,
    headers,
    parameters: queryParameters(request.parameters),
    body,
  }
}

export async function deserializePutBucketTags(output: OperationOutput): Promise<PutBucketTagsResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetBucketTags(request: GetBucketTagsRequest): OperationInput {
  return serializeEmpty('GetBucketTags', 'GET', request.bucket, request.headers, request.parameters)
}

function readTagging(root: XmlNode): Tagging {
  const tagSetNode = childOf(root, 'TagSet')
  const tags: Tag[] = []
  if (tagSetNode !== undefined) {
    for (const node of childrenOf(tagSetNode, 'Tag')) {
      tags.push({ key: textOf(node, 'Key'), value: textOf(node, 'Value') })
    }
  }
  return { tagSet: { tags: tags.length > 0 ? tags : undefined } }
}

export async function deserializeGetBucketTags(output: OperationOutput): Promise<GetBucketTagsResult> {
  const common = resultCommon(output)
  const text = output.body === undefined ? '' : await output.body.text()
  let root: XmlNode
  try {
    root = parseXml(text)
  } catch (err) {
    throw new DeserializationError('the response body is not XML', err instanceof Error ? err : undefined)
  }
  if (root.name !== 'Tagging') {
    throw new DeserializationError('expected element type <Tagging> but have <' + root.name + '>')
  }
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    tagging: readTagging(root),
  }
}

export function serializeDeleteBucketTags(request: DeleteBucketTagsRequest): OperationInput {
  return serializeEmpty('DeleteBucketTags', 'DELETE', request.bucket, request.headers, request.parameters)
}

export async function deserializeDeleteBucketTags(output: OperationOutput): Promise<DeleteBucketTagsResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}
