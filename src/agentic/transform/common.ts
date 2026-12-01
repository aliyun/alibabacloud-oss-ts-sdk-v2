import { DeserializationError } from '../../error/types.js'
import type { Owner, ServerSideEncryptionRule } from '../../models/bucket-basic.js'
import { requireField, setContentTypeIfAbsent, setDefaultContentMd5 } from '../../transform/common.js'
import type { OperationInput } from '../../types.js'
import { toBase64 } from '../../utils/base64.js'
import { utf8Encode } from '../../utils/bytes.js'
import { createHeaderFields } from '../../utils/header-fields.js'
import { md5 } from '../../utils/md5.js'
import { copyInto } from '../../utils/record.js'
import { buildXml } from '../../xml/build.js'
import type { XmlNode } from '../../xml/parse.js'
import { childOf, parseXml, textOf } from '../../xml/parse.js'

export const CONTENT_TYPE_XML = 'application/xml'
export const CONTENT_TYPE_JSON = 'application/json'
export const CONTENT_TYPE_DEFAULT = 'application/octet-stream'

/** Builds the query map: every sub-resource first, then the caller's own parameters. */
export function agenticParameters(subResources: readonly string[], parameters?: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {}
  for (const name of subResources) out[name] = ''
  copyInto(out, parameters)
  return out
}

/**
 * Serializes a request whose body is absent. `contentMd5` is the empty-body hash unless the caller
 * supplied one, and the sub-resources travel in `opMetadata` so the V1 signer covers them.
 */
export function serializeEmpty(
  opName: string,
  method: string,
  bucket: string | undefined,
  subResources: readonly string[],
  headers: Record<string, string> | undefined,
  parameters: Record<string, string> | undefined,
  contentType: string,
): OperationInput {
  const named = requireField(bucket, 'bucket')
  const bag = createHeaderFields(headers)
  setContentTypeIfAbsent(bag, contentType)
  setDefaultContentMd5(bag)

  return {
    opName,
    method,
    bucket: named,
    headers: bag,
    parameters: agenticParameters(subResources, parameters),
    opMetadata: { subResource: subResources.slice() },
  }
}

/** Serializes a request whose body is a string the serializer built, hashing it for `Content-MD5`. */
export function serializeXmlBody(
  opName: string,
  method: string,
  bucket: string | undefined,
  subResources: readonly string[],
  headers: Record<string, string> | undefined,
  parameters: Record<string, string> | undefined,
  body: string | undefined,
): OperationInput {
  const named = requireField(bucket, 'bucket')
  const bag = createHeaderFields(headers)
  setContentTypeIfAbsent(bag, CONTENT_TYPE_XML)
  setDefaultContentMd5(bag, body === undefined ? undefined : toBase64(md5(utf8Encode(body))))

  return {
    opName,
    method,
    bucket: named,
    headers: bag,
    parameters: agenticParameters(subResources, parameters),
    body,
    opMetadata: { subResource: subResources.slice() },
  }
}

/** Returns an empty child element. */
export function element(name: string, text: string): XmlNode {
  return { name, text, children: [] }
}

/** Builds one element root from the children that were set. */
export function rootOf(name: string, children: XmlNode[]): string {
  return buildXml({ name, text: '', children })
}

// --- XML readers shared by the agentic operations ---

/** A missing or foreign root is an error: a 200 whose body is not this element means something else answered. */
export function parseNamedRoot(text: string, expected: string): XmlNode {
  let root: XmlNode
  try {
    root = parseXml(text)
  } catch (err) {
    throw new DeserializationError('the response body is not XML', err instanceof Error ? err : undefined)
  }
  if (root.name !== expected) {
    throw new DeserializationError('expected element type <' + expected + '> but have <' + root.name + '>')
  }
  return root
}

/** Reads `<ID>` and `<DisplayName>` from the `<Owner>` child of `node`. */
export function readOwnerOf(node: XmlNode): Owner | undefined {
  const owner = childOf(node, 'Owner')
  if (owner === undefined) return undefined
  return { id: textOf(owner, 'ID'), displayName: textOf(owner, 'DisplayName') }
}

/**
 * Reads the encryption settings from an element. OSS nests them under
 * `<ApplyServerSideEncryptionByDefault>`; a flatter body is read as well.
 */
export function readEncryptionRule(node: XmlNode): ServerSideEncryptionRule {
  const wrapped = childOf(node, 'ApplyServerSideEncryptionByDefault')
  const source = wrapped ?? node
  return {
    sseAlgorithm: textOf(source, 'SSEAlgorithm'),
    kmsMasterKeyId: textOf(source, 'KMSMasterKeyID'),
    kmsDataEncryption: textOf(source, 'KMSDataEncryption'),
  }
}

/** Reads the `<ServerSideEncryptionRule>` child of `node`, when present. */
export function readServerSideEncryptionRuleOf(node: XmlNode): ServerSideEncryptionRule | undefined {
  const rule = childOf(node, 'ServerSideEncryptionRule')
  return rule === undefined ? undefined : readEncryptionRule(rule)
}

/** Builds the `<ServerSideEncryptionRule>` body, nesting under `<ApplyServerSideEncryptionByDefault>`. */
export function serverSideEncryptionRuleXml(rule: ServerSideEncryptionRule): string | undefined {
  const children: XmlNode[] = []
  if (rule.sseAlgorithm !== undefined) children.push(element('SSEAlgorithm', rule.sseAlgorithm))
  if (rule.kmsMasterKeyId !== undefined) children.push(element('KMSMasterKeyID', rule.kmsMasterKeyId))
  if (rule.kmsDataEncryption !== undefined) children.push(element('KMSDataEncryption', rule.kmsDataEncryption))
  if (children.length === 0) return undefined
  return rootOf('ServerSideEncryptionRule', [
    { name: 'ApplyServerSideEncryptionByDefault', text: '', children },
  ])
}
