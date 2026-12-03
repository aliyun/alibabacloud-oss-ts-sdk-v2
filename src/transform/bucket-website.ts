import { DeserializationError } from '../error/types.js'
import type {
  DeleteBucketWebsiteRequest,
  DeleteBucketWebsiteResult,
  ErrorDocument,
  GetBucketWebsiteRequest,
  GetBucketWebsiteResult,
  IndexDocument,
  MirrorAuth,
  MirrorHeaders,
  MirrorHeadersSet,
  MirrorMultiAlternate,
  MirrorMultiAlternates,
  MirrorReturnHeaders,
  MirrorTagging,
  MirrorTaggings,
  PutBucketWebsiteRequest,
  PutBucketWebsiteResult,
  ReturnHeader,
  RoutingRule,
  RoutingRuleCondition,
  RoutingRuleIncludeHeader,
  RoutingRuleLuaConfig,
  RoutingRuleRedirect,
  RoutingRules,
  WebsiteConfiguration,
} from '../models/bucket-website.js'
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
  toNumber,
} from './common.js'

function element(name: string, text: string): XmlNode {
  return { name, text, children: [] }
}

function container(name: string, children: XmlNode[]): XmlNode {
  return { name, text: '', children }
}

function appendString(children: XmlNode[], name: string, value?: string): void {
  if (value !== undefined) children.push(element(name, value))
}

function appendBoolean(children: XmlNode[], name: string, value?: boolean): void {
  if (value !== undefined) children.push(element(name, String(value)))
}

function appendNumber(children: XmlNode[], name: string, value?: number): void {
  if (value !== undefined) children.push(element(name, String(value)))
}

function appendStrings(children: XmlNode[], name: string, values?: string[]): void {
  if (values === undefined) return
  for (const value of values) children.push(element(name, value))
}

function queryParameters(parameters?: Record<string, string>): Record<string, string> {
  const query: Record<string, string> = { website: '' }
  copyInto(query, parameters)
  return query
}

function indexDocumentXml(document: IndexDocument): XmlNode {
  const children: XmlNode[] = []
  appendString(children, 'Suffix', document.suffix)
  appendBoolean(children, 'SupportSubDir', document.supportSubDir)
  appendNumber(children, 'Type', document.type)
  return container('IndexDocument', children)
}

function errorDocumentXml(document: ErrorDocument): XmlNode {
  const children: XmlNode[] = []
  appendString(children, 'Key', document.key)
  appendNumber(children, 'HttpStatus', document.httpStatus)
  return container('ErrorDocument', children)
}

function mirrorHeadersSetXml(set: MirrorHeadersSet): XmlNode {
  const children: XmlNode[] = []
  appendString(children, 'Key', set.key)
  appendString(children, 'Value', set.value)
  return container('Set', children)
}

function mirrorHeadersXml(headers: MirrorHeaders): XmlNode {
  const children: XmlNode[] = []
  appendBoolean(children, 'PassAll', headers.passAll)
  appendStrings(children, 'Pass', headers.passes)
  appendStrings(children, 'Remove', headers.removes)
  for (const set of headers.sets ?? []) children.push(mirrorHeadersSetXml(set))
  return container('MirrorHeaders', children)
}

function mirrorTaggingXml(tagging: MirrorTagging): XmlNode {
  const children: XmlNode[] = []
  appendString(children, 'Key', tagging.key)
  appendString(children, 'Value', tagging.value)
  return container('Taggings', children)
}

function mirrorTaggingsXml(taggings: MirrorTaggings): XmlNode {
  return container('MirrorTaggings', taggings.taggings?.map(mirrorTaggingXml) ?? [])
}

function mirrorMultiAlternateXml(alternate: MirrorMultiAlternate): XmlNode {
  const children: XmlNode[] = []
  appendNumber(children, 'MirrorMultiAlternateNumber', alternate.mirrorMultiAlternateNumber)
  appendString(children, 'MirrorMultiAlternateURL', alternate.mirrorMultiAlternateURL)
  appendString(children, 'MirrorMultiAlternateVpcId', alternate.mirrorMultiAlternateVpcId)
  appendString(children, 'MirrorMultiAlternateDstRegion', alternate.mirrorMultiAlternateDstRegion)
  return container('MirrorMultiAlternate', children)
}

function mirrorMultiAlternatesXml(alternates: MirrorMultiAlternates): XmlNode {
  return container(
    'MirrorMultiAlternates',
    alternates.mirrorMultiAlternates?.map(mirrorMultiAlternateXml) ?? [],
  )
}

function mirrorAuthXml(auth: MirrorAuth): XmlNode {
  const children: XmlNode[] = []
  appendString(children, 'AuthType', auth.authType)
  appendString(children, 'Region', auth.region)
  appendString(children, 'AccessKeyId', auth.accessKeyId)
  appendString(children, 'AccessKeySecret', auth.accessKeySecret)
  return container('MirrorAuth', children)
}

function returnHeaderXml(header: ReturnHeader): XmlNode {
  const children: XmlNode[] = []
  appendString(children, 'Key', header.key)
  appendString(children, 'Value', header.value)
  return container('ReturnHeader', children)
}

function mirrorReturnHeadersXml(headers: MirrorReturnHeaders): XmlNode {
  return container('MirrorReturnHeaders', headers.returnHeaders?.map(returnHeaderXml) ?? [])
}

function redirectXml(redirect: RoutingRuleRedirect): XmlNode {
  const children: XmlNode[] = []
  appendString(children, 'MirrorURL', redirect.mirrorURL)
  appendBoolean(children, 'MirrorFollowRedirect', redirect.mirrorFollowRedirect)
  appendBoolean(children, 'EnableReplacePrefix', redirect.enableReplacePrefix)
  appendString(children, 'ReplaceKeyWith', redirect.replaceKeyWith)
  appendString(children, 'HostName', redirect.hostName)
  appendBoolean(children, 'PassQueryString', redirect.passQueryString)
  if (redirect.mirrorHeaders !== undefined) children.push(mirrorHeadersXml(redirect.mirrorHeaders))
  appendString(children, 'ReplaceKeyPrefixWith', redirect.replaceKeyPrefixWith)
  appendString(children, 'RedirectType', redirect.redirectType)
  appendBoolean(children, 'MirrorSNI', redirect.mirrorSNI)
  appendString(children, 'Protocol', redirect.protocol)
  appendBoolean(children, 'MirrorCheckMd5', redirect.mirrorCheckMd5)
  appendNumber(children, 'HttpRedirectCode', redirect.httpRedirectCode)
  appendBoolean(children, 'MirrorPassOriginalSlashes', redirect.mirrorPassOriginalSlashes)
  appendBoolean(children, 'MirrorPassQueryString', redirect.mirrorPassQueryString)
  appendNumber(children, 'MirrorAsyncStatus', redirect.mirrorAsyncStatus)
  if (redirect.mirrorAuth !== undefined) children.push(mirrorAuthXml(redirect.mirrorAuth))
  appendString(children, 'MirrorURLProbe', redirect.mirrorURLProbe)
  appendBoolean(children, 'MirrorAllowVideoSnapshot', redirect.mirrorAllowVideoSnapshot)
  appendString(children, 'MirrorURLSlave', redirect.mirrorURLSlave)
  appendString(children, 'MirrorDstVpcId', redirect.mirrorDstVpcId)
  appendBoolean(children, 'MirrorUserLastModified', redirect.mirrorUserLastModified)
  appendBoolean(children, 'MirrorUsingRole', redirect.mirrorUsingRole)
  appendBoolean(children, 'MirrorIsExpressTunnel', redirect.mirrorIsExpressTunnel)
  appendBoolean(children, 'MirrorProxyPass', redirect.mirrorProxyPass)
  if (redirect.mirrorTaggings !== undefined) children.push(mirrorTaggingsXml(redirect.mirrorTaggings))
  appendString(children, 'MirrorDstSlaveVpcId', redirect.mirrorDstSlaveVpcId)
  appendString(children, 'MirrorDstRegion', redirect.mirrorDstRegion)
  appendBoolean(children, 'MirrorSwitchAllErrors', redirect.mirrorSwitchAllErrors)
  appendString(children, 'MirrorTunnelId', redirect.mirrorTunnelId)
  appendString(children, 'MirrorRole', redirect.mirrorRole)
  appendBoolean(children, 'MirrorAllowGetImageInfo', redirect.mirrorAllowGetImageInfo)
  appendBoolean(children, 'MirrorSaveOssMeta', redirect.mirrorSaveOssMeta)
  appendBoolean(children, 'MirrorAllowHeadObject', redirect.mirrorAllowHeadObject)
  if (redirect.mirrorMultiAlternates !== undefined) {
    children.push(mirrorMultiAlternatesXml(redirect.mirrorMultiAlternates))
  }
  appendString(children, 'TransparentMirrorResponseCodes', redirect.transparentMirrorResponseCodes)
  if (redirect.mirrorReturnHeaders !== undefined) {
    children.push(mirrorReturnHeadersXml(redirect.mirrorReturnHeaders))
  }
  return container('Redirect', children)
}

function includeHeaderXml(header: RoutingRuleIncludeHeader): XmlNode {
  const children: XmlNode[] = []
  appendString(children, 'Key', header.key)
  appendString(children, 'Equals', header.equals)
  appendString(children, 'StartsWith', header.startsWith)
  appendString(children, 'EndsWith', header.endsWith)
  return container('IncludeHeader', children)
}

function conditionXml(condition: RoutingRuleCondition): XmlNode {
  const children: XmlNode[] = []
  appendString(children, 'KeyPrefixEquals', condition.keyPrefixEquals)
  appendString(children, 'KeySuffixEquals', condition.keySuffixEquals)
  appendNumber(children, 'HttpErrorCodeReturnedEquals', condition.httpErrorCodeReturnedEquals)
  for (const header of condition.includeHeaders ?? []) children.push(includeHeaderXml(header))
  return container('Condition', children)
}

function luaConfigXml(luaConfig: RoutingRuleLuaConfig): XmlNode {
  const children: XmlNode[] = []
  appendString(children, 'Script', luaConfig.script)
  return container('LuaConfig', children)
}

function routingRuleXml(rule: RoutingRule): XmlNode {
  const children: XmlNode[] = []
  appendNumber(children, 'RuleNumber', rule.ruleNumber)
  if (rule.condition !== undefined) children.push(conditionXml(rule.condition))
  if (rule.redirect !== undefined) children.push(redirectXml(rule.redirect))
  if (rule.luaConfig !== undefined) children.push(luaConfigXml(rule.luaConfig))
  return container('RoutingRule', children)
}

function routingRulesXml(rules: RoutingRules): XmlNode {
  return container('RoutingRules', rules.routingRules?.map(routingRuleXml) ?? [])
}

function configurationXml(configuration: WebsiteConfiguration): string {
  const children: XmlNode[] = []
  if (configuration.indexDocument !== undefined) {
    children.push(indexDocumentXml(configuration.indexDocument))
  }
  if (configuration.errorDocument !== undefined) {
    children.push(errorDocumentXml(configuration.errorDocument))
  }
  if (configuration.routingRules !== undefined) children.push(routingRulesXml(configuration.routingRules))
  return buildXml(container('WebsiteConfiguration', children))
}

export function serializePutBucketWebsite(request: PutBucketWebsiteRequest): OperationInput {
  const bucket = requireField(request.bucket, 'bucket')
  const configuration = requireField(request.websiteConfiguration, 'websiteConfiguration')
  const body = configurationXml(configuration)

  const headers = createHeaderFields(request.headers)
  setContentTypeIfAbsent(headers, 'application/xml')
  setDefaultContentMd5(headers, toBase64(md5(utf8Encode(body))))

  return {
    opName: 'PutBucketWebsite',
    method: 'PUT',
    bucket,
    headers,
    parameters: queryParameters(request.parameters),
    body,
  }
}

export async function deserializePutBucketWebsite(
  output: OperationOutput,
): Promise<PutBucketWebsiteResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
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

export function serializeGetBucketWebsite(request: GetBucketWebsiteRequest): OperationInput {
  return serializeEmpty('GetBucketWebsite', 'GET', request.bucket, request.headers, request.parameters)
}

function stringsOf(node: XmlNode, name: string): string[] | undefined {
  const elements = childrenOf(node, name)
  return elements.length === 0 ? undefined : elements.map((child) => child.text.trim())
}

function readIndexDocument(node: XmlNode): IndexDocument {
  return {
    suffix: textOf(node, 'Suffix'),
    supportSubDir: toBoolean(textOf(node, 'SupportSubDir')),
    type: toNumber(textOf(node, 'Type')),
  }
}

function readErrorDocument(node: XmlNode): ErrorDocument {
  return { key: textOf(node, 'Key'), httpStatus: toNumber(textOf(node, 'HttpStatus')) }
}

function readMirrorHeadersSet(node: XmlNode): MirrorHeadersSet {
  return { key: textOf(node, 'Key'), value: textOf(node, 'Value') }
}

function readMirrorHeaders(node: XmlNode): MirrorHeaders {
  return {
    passAll: toBoolean(textOf(node, 'PassAll')),
    passes: stringsOf(node, 'Pass'),
    removes: stringsOf(node, 'Remove'),
    sets: childrenOf(node, 'Set').map(readMirrorHeadersSet),
  }
}

function readMirrorTagging(node: XmlNode): MirrorTagging {
  return { key: textOf(node, 'Key'), value: textOf(node, 'Value') }
}

function readMirrorTaggings(node: XmlNode): MirrorTaggings {
  return { taggings: childrenOf(node, 'Taggings').map(readMirrorTagging) }
}

function readMirrorMultiAlternate(node: XmlNode): MirrorMultiAlternate {
  return {
    mirrorMultiAlternateNumber: toNumber(textOf(node, 'MirrorMultiAlternateNumber')),
    mirrorMultiAlternateURL: textOf(node, 'MirrorMultiAlternateURL'),
    mirrorMultiAlternateVpcId: textOf(node, 'MirrorMultiAlternateVpcId'),
    mirrorMultiAlternateDstRegion: textOf(node, 'MirrorMultiAlternateDstRegion'),
  }
}

function readMirrorMultiAlternates(node: XmlNode): MirrorMultiAlternates {
  return { mirrorMultiAlternates: childrenOf(node, 'MirrorMultiAlternate').map(readMirrorMultiAlternate) }
}

function readMirrorAuth(node: XmlNode): MirrorAuth {
  return {
    accessKeyId: textOf(node, 'AccessKeyId'),
    accessKeySecret: textOf(node, 'AccessKeySecret'),
    authType: textOf(node, 'AuthType'),
    region: textOf(node, 'Region'),
  }
}

function readReturnHeader(node: XmlNode): ReturnHeader {
  return { key: textOf(node, 'Key'), value: textOf(node, 'Value') }
}

function readMirrorReturnHeaders(node: XmlNode): MirrorReturnHeaders {
  return { returnHeaders: childrenOf(node, 'ReturnHeader').map(readReturnHeader) }
}

function readRedirect(node: XmlNode): RoutingRuleRedirect {
  const mirrorHeaders = childOf(node, 'MirrorHeaders')
  const mirrorTaggings = childOf(node, 'MirrorTaggings')
  const mirrorAuth = childOf(node, 'MirrorAuth')
  const mirrorMultiAlternates = childOf(node, 'MirrorMultiAlternates')
  const mirrorReturnHeaders = childOf(node, 'MirrorReturnHeaders')
  return {
    mirrorURL: textOf(node, 'MirrorURL'),
    mirrorFollowRedirect: toBoolean(textOf(node, 'MirrorFollowRedirect')),
    enableReplacePrefix: toBoolean(textOf(node, 'EnableReplacePrefix')),
    replaceKeyWith: textOf(node, 'ReplaceKeyWith'),
    hostName: textOf(node, 'HostName'),
    passQueryString: toBoolean(textOf(node, 'PassQueryString')),
    mirrorHeaders: mirrorHeaders === undefined ? undefined : readMirrorHeaders(mirrorHeaders),
    replaceKeyPrefixWith: textOf(node, 'ReplaceKeyPrefixWith'),
    redirectType: textOf(node, 'RedirectType'),
    mirrorSNI: toBoolean(textOf(node, 'MirrorSNI')),
    protocol: textOf(node, 'Protocol'),
    mirrorCheckMd5: toBoolean(textOf(node, 'MirrorCheckMd5')),
    httpRedirectCode: toNumber(textOf(node, 'HttpRedirectCode')),
    mirrorPassOriginalSlashes: toBoolean(textOf(node, 'MirrorPassOriginalSlashes')),
    mirrorPassQueryString: toBoolean(textOf(node, 'MirrorPassQueryString')),
    mirrorAsyncStatus: toNumber(textOf(node, 'MirrorAsyncStatus')),
    mirrorAuth: mirrorAuth === undefined ? undefined : readMirrorAuth(mirrorAuth),
    mirrorURLProbe: textOf(node, 'MirrorURLProbe'),
    mirrorAllowVideoSnapshot: toBoolean(textOf(node, 'MirrorAllowVideoSnapshot')),
    mirrorURLSlave: textOf(node, 'MirrorURLSlave'),
    mirrorDstVpcId: textOf(node, 'MirrorDstVpcId'),
    mirrorUserLastModified: toBoolean(textOf(node, 'MirrorUserLastModified')),
    mirrorUsingRole: toBoolean(textOf(node, 'MirrorUsingRole')),
    mirrorIsExpressTunnel: toBoolean(textOf(node, 'MirrorIsExpressTunnel')),
    mirrorProxyPass: toBoolean(textOf(node, 'MirrorProxyPass')),
    mirrorTaggings: mirrorTaggings === undefined ? undefined : readMirrorTaggings(mirrorTaggings),
    mirrorDstSlaveVpcId: textOf(node, 'MirrorDstSlaveVpcId'),
    mirrorDstRegion: textOf(node, 'MirrorDstRegion'),
    mirrorSwitchAllErrors: toBoolean(textOf(node, 'MirrorSwitchAllErrors')),
    mirrorTunnelId: textOf(node, 'MirrorTunnelId'),
    mirrorRole: textOf(node, 'MirrorRole'),
    mirrorAllowGetImageInfo: toBoolean(textOf(node, 'MirrorAllowGetImageInfo')),
    mirrorSaveOssMeta: toBoolean(textOf(node, 'MirrorSaveOssMeta')),
    mirrorAllowHeadObject: toBoolean(textOf(node, 'MirrorAllowHeadObject')),
    mirrorMultiAlternates:
      mirrorMultiAlternates === undefined ? undefined : readMirrorMultiAlternates(mirrorMultiAlternates),
    transparentMirrorResponseCodes: textOf(node, 'TransparentMirrorResponseCodes'),
    mirrorReturnHeaders:
      mirrorReturnHeaders === undefined ? undefined : readMirrorReturnHeaders(mirrorReturnHeaders),
  }
}

function readIncludeHeader(node: XmlNode): RoutingRuleIncludeHeader {
  return {
    key: textOf(node, 'Key'),
    equals: textOf(node, 'Equals'),
    startsWith: textOf(node, 'StartsWith'),
    endsWith: textOf(node, 'EndsWith'),
  }
}

function readCondition(node: XmlNode): RoutingRuleCondition {
  return {
    keyPrefixEquals: textOf(node, 'KeyPrefixEquals'),
    keySuffixEquals: textOf(node, 'KeySuffixEquals'),
    httpErrorCodeReturnedEquals: toNumber(textOf(node, 'HttpErrorCodeReturnedEquals')),
    includeHeaders: childrenOf(node, 'IncludeHeader').map(readIncludeHeader),
  }
}

function readLuaConfig(node: XmlNode): RoutingRuleLuaConfig {
  return { script: textOf(node, 'Script') }
}

function readRoutingRule(node: XmlNode): RoutingRule {
  const condition = childOf(node, 'Condition')
  const redirect = childOf(node, 'Redirect')
  const luaConfig = childOf(node, 'LuaConfig')
  return {
    ruleNumber: toNumber(textOf(node, 'RuleNumber')),
    condition: condition === undefined ? undefined : readCondition(condition),
    redirect: redirect === undefined ? undefined : readRedirect(redirect),
    luaConfig: luaConfig === undefined ? undefined : readLuaConfig(luaConfig),
  }
}

function readRoutingRules(node: XmlNode): RoutingRules {
  return { routingRules: childrenOf(node, 'RoutingRule').map(readRoutingRule) }
}

function readConfigurationRoot(root: XmlNode): WebsiteConfiguration {
  const indexDocument = childOf(root, 'IndexDocument')
  const errorDocument = childOf(root, 'ErrorDocument')
  const routingRules = childOf(root, 'RoutingRules')
  return {
    indexDocument: indexDocument === undefined ? undefined : readIndexDocument(indexDocument),
    errorDocument: errorDocument === undefined ? undefined : readErrorDocument(errorDocument),
    routingRules: routingRules === undefined ? undefined : readRoutingRules(routingRules),
  }
}

export async function deserializeGetBucketWebsite(
  output: OperationOutput,
): Promise<GetBucketWebsiteResult> {
  const common = resultCommon(output)
  const text = output.body === undefined ? '' : await output.body.text()
  let root: XmlNode
  try {
    root = parseXml(text)
  } catch (err) {
    throw new DeserializationError('the response body is not XML', err instanceof Error ? err : undefined)
  }
  if (root.name !== 'WebsiteConfiguration') {
    throw new DeserializationError(
      'expected element type <WebsiteConfiguration> but have <' + root.name + '>',
    )
  }
  return {
    status: common.status,
    statusCode: common.statusCode,
    requestId: common.requestId,
    headers: common.headers,
    websiteConfiguration: readConfigurationRoot(root),
  }
}

export function serializeDeleteBucketWebsite(request: DeleteBucketWebsiteRequest): OperationInput {
  return serializeEmpty(
    'DeleteBucketWebsite',
    'DELETE',
    request.bucket,
    request.headers,
    request.parameters,
  )
}

export async function deserializeDeleteBucketWebsite(
  output: OperationOutput,
): Promise<DeleteBucketWebsiteResult> {
  const common = resultCommon(output)
  if (output.body !== undefined) await output.body.bytes()
  return common
}
