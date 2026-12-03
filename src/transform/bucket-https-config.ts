import { DeserializationError } from '../error/types.js'
import type {
  CipherSuite,
  GetBucketHttpsConfigRequest,
  GetBucketHttpsConfigResult,
  HttpsConfiguration,
  PutBucketHttpsConfigRequest,
  PutBucketHttpsConfigResult,
  TLS,
} from '../models/bucket-https-config.js'
import type { OperationInput, OperationOutput } from '../types.js'
import { toBase64 } from '../utils/base64.js'
import { utf8Encode } from '../utils/bytes.js'
import { createHeaderFields } from '../utils/header-fields.js'
import { md5 } from '../utils/md5.js'
import { copyInto } from '../utils/record.js'
import { buildXml } from '../xml/build.js'
import type { XmlNode } from '../xml/parse.js'
import { childOf, childrenOf, parseXml, textOf } from '../xml/parse.js'
import {
  requireField,
  resultCommon,
  setContentTypeIfAbsent,
  setDefaultContentMd5,
  toBoolean,
} from './common.js'

function element(name: string, text: string): XmlNode {
  return { name, text, children: [] }
}

function appendStrings(children: XmlNode[], name: string, values?: string[]): void {
  if (values === undefined) return
  for (const value of values) children.push(element(name, value))
}

function queryParameters(parameters?: Record<string, string>): Record<string, string> {
  const query: Record<string, string> = { httpsConfig: '' }
  copyInto(query, parameters)
  return query
}

function tlsXml(tls: TLS): XmlNode {
  const children: XmlNode[] = []
  if (tls.enable !== undefined) children.push(element('Enable', String(tls.enable)))
  appendStrings(children, 'TLSVersion', tls.tlsVersions)
  return { name: 'TLS', text: '', children }
}

function cipherSuiteXml(cipherSuite: CipherSuite): XmlNode {
  const children: XmlNode[] = []
  if (cipherSuite.enable !== undefined) children.push(element('Enable', String(cipherSuite.enable)))
  if (cipherSuite.strongCipherSuite !== undefined) {
    children.push(element('StrongCipherSuite', String(cipherSuite.strongCipherSuite)))
  }
  appendStrings(children, 'CustomCipherSuite', cipherSuite.customCipherSuites)
  appendStrings(children, 'TLS13CustomCipherSuite', cipherSuite.tls13CustomCipherSuites)
  return { name: 'CipherSuite', text: '', children }
}

function configurationXml(configuration: HttpsConfiguration): string {
  const children: XmlNode[] = []
  if (configuration.tls !== undefined) children.push(tlsXml(configuration.tls))
  if (configuration.cipherSuite !== undefined) children.push(cipherSuiteXml(configuration.cipherSuite))
  return buildXml({ name: 'HttpsConfiguration', text: '', children })
}

export function serializePutBucketHttpsConfig(request: PutBucketHttpsConfigRequest): OperationInput {
  const bucket = requireField(request.bucket, 'bucket')
  const configuration = requireField(request.httpsConfiguration, 'httpsConfiguration')
  const body = configurationXml(configuration)

  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, 'application/xml')
  setDefaultContentMd5(headers, toBase64(md5(utf8Encode(body))))

  return {
    opName: 'PutBucketHttpsConfig',
    method: 'PUT',
    bucket,
    headers,
    parameters: queryParameters(request.parameters),
    body,
  }
}

export async function deserializePutBucketHttpsConfig(
  output: OperationOutput,
): Promise<PutBucketHttpsConfigResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}

export function serializeGetBucketHttpsConfig(request: GetBucketHttpsConfigRequest): OperationInput {
  const bucket = requireField(request.bucket, 'bucket')
  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, 'application/xml')
  setDefaultContentMd5(headers)
  return {
    opName: 'GetBucketHttpsConfig',
    method: 'GET',
    bucket,
    headers,
    parameters: queryParameters(request.parameters),
  }
}

function stringsOf(node: XmlNode, name: string): string[] | undefined {
  const elements = childrenOf(node, name)
  return elements.length === 0 ? undefined : elements.map((child) => child.text.trim())
}

function readTls(node: XmlNode): TLS {
  return { enable: toBoolean(textOf(node, 'Enable')), tlsVersions: stringsOf(node, 'TLSVersion') }
}

function readCipherSuite(node: XmlNode): CipherSuite {
  return {
    enable: toBoolean(textOf(node, 'Enable')),
    strongCipherSuite: toBoolean(textOf(node, 'StrongCipherSuite')),
    customCipherSuites: stringsOf(node, 'CustomCipherSuite'),
    tls13CustomCipherSuites: stringsOf(node, 'TLS13CustomCipherSuite'),
  }
}

export async function deserializeGetBucketHttpsConfig(
  output: OperationOutput,
): Promise<GetBucketHttpsConfigResult> {
  const common = resultCommon(output)
  const text = output.body === undefined ? '' : await output.body.text()
  let root: XmlNode
  try {
    root = parseXml(text)
  } catch (err) {
    throw new DeserializationError('the response body is not XML', err instanceof Error ? err : undefined)
  }
  if (root.name !== 'HttpsConfiguration') {
    throw new DeserializationError(
      'expected element type <HttpsConfiguration> but have <' + root.name + '>',
    )
  }
  const tls = childOf(root, 'TLS')
  const cipherSuite = childOf(root, 'CipherSuite')
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    httpsConfiguration: {
      tls: tls === undefined ? undefined : readTls(tls),
      cipherSuite: cipherSuite === undefined ? undefined : readCipherSuite(cipherSuite),
    },
  }
}
