import { DeserializationError } from '../error/types.js'
import type {
  CORSConfiguration,
  CORSRule,
  DeleteBucketCorsRequest,
  DeleteBucketCorsResult,
  GetBucketCorsRequest,
  GetBucketCorsResult,
  PutBucketCorsRequest,
  PutBucketCorsResult,
} from '../models/bucket-cors.js'
import type { OperationInput, OperationOutput } from '../types.js'
import { toBase64 } from '../utils/base64.js'
import { utf8Encode } from '../utils/bytes.js'
import { createHeaderFields } from '../utils/header-fields.js'
import { md5 } from '../utils/md5.js'
import { copyInto } from '../utils/record.js'
import { buildXml } from '../xml/build.js'
import type { XmlNode } from '../xml/parse.js'
import { childrenOf, parseXml } from '../xml/parse.js'
import {
  requireField,
  resultCommon,
  setContentTypeIfAbsent,
  setDefaultContentMd5,
  toBoolean,
  toNumber,
} from './common.js'

function element(name: string, text: string): XmlNode {
  return { name, text, children: [] }
}

/** Appends one `name` element per list entry, in the order the caller supplied. */
function appendStrings(children: XmlNode[], name: string, values?: string[]): void {
  if (values === undefined) return
  for (const value of values) children.push(element(name, value))
}

function ruleXml(rule: CORSRule): XmlNode {
  const children: XmlNode[] = []
  appendStrings(children, 'AllowedOrigin', rule.allowedOrigins)
  appendStrings(children, 'AllowedMethod', rule.allowedMethods)
  appendStrings(children, 'AllowedHeader', rule.allowedHeaders)
  appendStrings(children, 'ExposeHeader', rule.exposeHeaders)
  if (rule.maxAgeSeconds !== undefined) {
    children.push(element('MaxAgeSeconds', String(rule.maxAgeSeconds)))
  }
  return { name: 'CORSRule', text: '', children }
}

function configurationXml(configuration: CORSConfiguration): string {
  const children: XmlNode[] = []
  if (configuration.corsRules !== undefined) {
    for (const rule of configuration.corsRules) children.push(ruleXml(rule))
  }
  if (configuration.responseVary !== undefined) {
    children.push(element('ResponseVary', configuration.responseVary ? 'true' : 'false'))
  }
  return buildXml({ name: 'CORSConfiguration', text: '', children })
}

function queryParameters(parameters?: Record<string, string>): Record<string, string> {
  const query: Record<string, string> = { cors: '' }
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

export function serializePutBucketCors(request: PutBucketCorsRequest): OperationInput {
  const configuration = requireField(request.corsConfiguration, 'corsConfiguration')
  const named = requireField(request.bucket, 'bucket')
  const body = configurationXml(configuration)

  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, 'application/xml')
  setDefaultContentMd5(headers, toBase64(md5(utf8Encode(body))))

  return {
    opName: 'PutBucketCors',
    method: 'PUT',
    bucket: named,
    headers,
    parameters: queryParameters(request.parameters),
    body,
  }
}

export async function deserializePutBucketCors(output: OperationOutput): Promise<PutBucketCorsResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetBucketCors(request: GetBucketCorsRequest): OperationInput {
  return serializeEmpty('GetBucketCors', 'GET', request.bucket, request.headers, request.parameters)
}

function stringsOf(node: XmlNode, name: string): string[] | undefined {
  const elements = childrenOf(node, name)
  return elements.length === 0 ? undefined : elements.map((child) => child.text.trim())
}

function readRule(node: XmlNode): CORSRule {
  return {
    allowedOrigins: stringsOf(node, 'AllowedOrigin'),
    allowedMethods: stringsOf(node, 'AllowedMethod'),
    allowedHeaders: stringsOf(node, 'AllowedHeader'),
    exposeHeaders: stringsOf(node, 'ExposeHeader'),
    maxAgeSeconds: toNumber(childrenOf(node, 'MaxAgeSeconds')[0]?.text),
  }
}

function readConfiguration(root: XmlNode): CORSConfiguration {
  return {
    corsRules: childrenOf(root, 'CORSRule').map(readRule),
    responseVary: toBoolean(childrenOf(root, 'ResponseVary')[0]?.text),
  }
}

export async function deserializeGetBucketCors(output: OperationOutput): Promise<GetBucketCorsResult> {
  const common = resultCommon(output)
  const text = output.body === undefined ? '' : await output.body.text()
  let root: XmlNode
  try {
    root = parseXml(text)
  } catch (err) {
    throw new DeserializationError('the response body is not XML', err instanceof Error ? err : undefined)
  }
  if (root.name !== 'CORSConfiguration') {
    throw new DeserializationError('expected element type <CORSConfiguration> but have <' + root.name + '>')
  }
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    corsConfiguration: readConfiguration(root),
  }
}

export function serializeDeleteBucketCors(request: DeleteBucketCorsRequest): OperationInput {
  return serializeEmpty('DeleteBucketCors', 'DELETE', request.bucket, request.headers, request.parameters)
}

export async function deserializeDeleteBucketCors(output: OperationOutput): Promise<DeleteBucketCorsResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}
