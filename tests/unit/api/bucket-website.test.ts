import { describe, expect, it } from 'vitest'
import {
  DeleteBucketWebsite,
  GetBucketWebsite,
  PutBucketWebsite,
} from '../../../src/api/bucket-website.js'
import type { WebsiteConfiguration } from '../../../src/models/bucket-website.js'
import type { OperationOutput } from '../../../src/types.js'
import { SpyBody, textBody } from '../../fixtures/mock-transport.js'
import { headersOf } from '../../fixtures/serialized-headers.js'

const EMPTY_BODY_MD5 = '1B2M2Y8AsgTpgAmY7PhCfg=='
const XML_DECLARATION = '<?xml version="1.0" encoding="UTF-8"?>'

const BASIC_BODY =
  XML_DECLARATION +
  '<WebsiteConfiguration>' +
  '<IndexDocument><Suffix>index.html</Suffix><SupportSubDir>true</SupportSubDir><Type>0</Type></IndexDocument>' +
  '<ErrorDocument><Key>error.html</Key><HttpStatus>404</HttpStatus></ErrorDocument>' +
  '</WebsiteConfiguration>'

const FULL_BODY =
  XML_DECLARATION +
  '<WebsiteConfiguration><RoutingRules><RoutingRule>' +
  '<RuleNumber>1</RuleNumber>' +
  '<Condition><KeyPrefixEquals>abc/</KeyPrefixEquals><KeySuffixEquals>.txt</KeySuffixEquals>' +
  '<HttpErrorCodeReturnedEquals>404</HttpErrorCodeReturnedEquals>' +
  '<IncludeHeader><Key>k1</Key><Equals>v1</Equals><StartsWith>p</StartsWith><EndsWith>s</EndsWith></IncludeHeader>' +
  '</Condition>' +
  '<Redirect>' +
  '<MirrorURL>http://example.com/</MirrorURL>' +
  '<MirrorFollowRedirect>true</MirrorFollowRedirect>' +
  '<EnableReplacePrefix>true</EnableReplacePrefix>' +
  '<ReplaceKeyWith>prefix/${key}</ReplaceKeyWith>' +
  '<HostName>example.com</HostName>' +
  '<PassQueryString>true</PassQueryString>' +
  '<MirrorHeaders><PassAll>true</PassAll><Pass>myheader-key1</Pass><Remove>myheader-key3</Remove>' +
  '<Set><Key>myheader-key5</Key><Value>myheader-value5</Value></Set></MirrorHeaders>' +
  '<ReplaceKeyPrefixWith>def/</ReplaceKeyPrefixWith>' +
  '<RedirectType>Mirror</RedirectType>' +
  '<MirrorSNI>true</MirrorSNI>' +
  '<Protocol>https</Protocol>' +
  '<MirrorCheckMd5>false</MirrorCheckMd5>' +
  '<HttpRedirectCode>301</HttpRedirectCode>' +
  '<MirrorPassOriginalSlashes>false</MirrorPassOriginalSlashes>' +
  '<MirrorPassQueryString>true</MirrorPassQueryString>' +
  '<MirrorAsyncStatus>302</MirrorAsyncStatus>' +
  '<MirrorAuth><AuthType>S3V4</AuthType><Region>ap-southeast-1</Region>' +
  '<AccessKeyId>TESTAK</AccessKeyId><AccessKeySecret>TESTSK</AccessKeySecret></MirrorAuth>' +
  '<MirrorURLProbe>http://probe.example.com/</MirrorURLProbe>' +
  '<MirrorAllowVideoSnapshot>true</MirrorAllowVideoSnapshot>' +
  '<MirrorURLSlave>http://slave.example.com/</MirrorURLSlave>' +
  '<MirrorDstVpcId>vpc-1</MirrorDstVpcId>' +
  '<MirrorUserLastModified>true</MirrorUserLastModified>' +
  '<MirrorUsingRole>true</MirrorUsingRole>' +
  '<MirrorIsExpressTunnel>true</MirrorIsExpressTunnel>' +
  '<MirrorProxyPass>false</MirrorProxyPass>' +
  '<MirrorTaggings><Taggings><Key>k</Key><Value>v</Value></Taggings></MirrorTaggings>' +
  '<MirrorDstSlaveVpcId>vpc-2</MirrorDstSlaveVpcId>' +
  '<MirrorDstRegion>cn-hangzhou</MirrorDstRegion>' +
  '<MirrorSwitchAllErrors>false</MirrorSwitchAllErrors>' +
  '<MirrorTunnelId>tunnel-1</MirrorTunnelId>' +
  '<MirrorRole>aliyun-test-role</MirrorRole>' +
  '<MirrorAllowGetImageInfo>true</MirrorAllowGetImageInfo>' +
  '<MirrorSaveOssMeta>true</MirrorSaveOssMeta>' +
  '<MirrorAllowHeadObject>true</MirrorAllowHeadObject>' +
  '<MirrorMultiAlternates><MirrorMultiAlternate>' +
  '<MirrorMultiAlternateNumber>1</MirrorMultiAlternateNumber>' +
  '<MirrorMultiAlternateURL>http://a1.example.com/</MirrorMultiAlternateURL>' +
  '<MirrorMultiAlternateVpcId>vpc-a1</MirrorMultiAlternateVpcId>' +
  '<MirrorMultiAlternateDstRegion>oss-cn-shanghai</MirrorMultiAlternateDstRegion>' +
  '</MirrorMultiAlternate></MirrorMultiAlternates>' +
  '<TransparentMirrorResponseCodes>400</TransparentMirrorResponseCodes>' +
  '<MirrorReturnHeaders><ReturnHeader><Key>rh</Key><Value>rv</Value></ReturnHeader></MirrorReturnHeaders>' +
  '</Redirect>' +
  '<LuaConfig><Script>test.lua</Script></LuaConfig>' +
  '</RoutingRule></RoutingRules></WebsiteConfiguration>'

const BASIC_CONFIGURATION: WebsiteConfiguration = {
  indexDocument: { suffix: 'index.html', supportSubDir: true, type: 0 },
  errorDocument: { key: 'error.html', httpStatus: 404 },
}

const FULL_CONFIGURATION: WebsiteConfiguration = {
  routingRules: {
    routingRules: [
      {
        ruleNumber: 1,
        condition: {
          keyPrefixEquals: 'abc/',
          keySuffixEquals: '.txt',
          httpErrorCodeReturnedEquals: 404,
          includeHeaders: [{ key: 'k1', equals: 'v1', startsWith: 'p', endsWith: 's' }],
        },
        redirect: {
          mirrorURL: 'http://example.com/',
          mirrorFollowRedirect: true,
          enableReplacePrefix: true,
          replaceKeyWith: 'prefix/${key}',
          hostName: 'example.com',
          passQueryString: true,
          mirrorHeaders: {
            passAll: true,
            passes: ['myheader-key1'],
            removes: ['myheader-key3'],
            sets: [{ key: 'myheader-key5', value: 'myheader-value5' }],
          },
          replaceKeyPrefixWith: 'def/',
          redirectType: 'Mirror',
          mirrorSNI: true,
          protocol: 'https',
          mirrorCheckMd5: false,
          httpRedirectCode: 301,
          mirrorPassOriginalSlashes: false,
          mirrorPassQueryString: true,
          mirrorAsyncStatus: 302,
          mirrorAuth: {
            authType: 'S3V4',
            region: 'ap-southeast-1',
            accessKeyId: 'TESTAK',
            accessKeySecret: 'TESTSK',
          },
          mirrorURLProbe: 'http://probe.example.com/',
          mirrorAllowVideoSnapshot: true,
          mirrorURLSlave: 'http://slave.example.com/',
          mirrorDstVpcId: 'vpc-1',
          mirrorUserLastModified: true,
          mirrorUsingRole: true,
          mirrorIsExpressTunnel: true,
          mirrorProxyPass: false,
          mirrorTaggings: { taggings: [{ key: 'k', value: 'v' }] },
          mirrorDstSlaveVpcId: 'vpc-2',
          mirrorDstRegion: 'cn-hangzhou',
          mirrorSwitchAllErrors: false,
          mirrorTunnelId: 'tunnel-1',
          mirrorRole: 'aliyun-test-role',
          mirrorAllowGetImageInfo: true,
          mirrorSaveOssMeta: true,
          mirrorAllowHeadObject: true,
          mirrorMultiAlternates: {
            mirrorMultiAlternates: [
              {
                mirrorMultiAlternateNumber: 1,
                mirrorMultiAlternateURL: 'http://a1.example.com/',
                mirrorMultiAlternateVpcId: 'vpc-a1',
                mirrorMultiAlternateDstRegion: 'oss-cn-shanghai',
              },
            ],
          },
          transparentMirrorResponseCodes: '400',
          mirrorReturnHeaders: { returnHeaders: [{ key: 'rh', value: 'rv' }] },
        },
        luaConfig: { script: 'test.lua' },
      },
    ],
  },
}

function output(body: string, statusCode = 200): OperationOutput {
  return {
    input: { opName: 'Test', method: 'GET' },
    status: 'OK',
    statusCode,
    headers: { 'x-oss-request-id': 'req-1' },
    body: textBody(body),
  }
}

describe('PutBucketWebsite serialize', () => {
  it('writes the index and error documents with the website sub-resource and body MD5', async () => {
    const command = new PutBucketWebsite({ bucket: 'bucket-1', websiteConfiguration: BASIC_CONFIGURATION })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('PutBucketWebsite')
    expect(serialized.method).toBe('PUT')
    expect(serialized.bucket).toBe('bucket-1')
    expect(serialized.parameters).toEqual({ website: '' })
    expect(serialized.body).toBe(BASIC_BODY)
    expect(headersOf(serialized)['Content-Type']).toBe('application/xml')
    expect(headersOf(serialized)['Content-MD5']).toBe('pgeUbMAHmimVUYrbxyu8yw==')
  })

  it('writes the routing rules with every mirror option', async () => {
    const command = new PutBucketWebsite({ bucket: 'bucket-1', websiteConfiguration: FULL_CONFIGURATION })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(FULL_BODY)
    expect(headersOf(serialized)['Content-MD5']).toBe('gisSfhOLD1nRvaCE0MpCQQ==')
  })

  it('keeps the root element when the configuration is empty', async () => {
    const command = new PutBucketWebsite({ bucket: 'bucket-1', websiteConfiguration: {} })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(XML_DECLARATION + '<WebsiteConfiguration/>')
    expect(headersOf(serialized)['Content-MD5']).toBe('bqvSuUSgok2Jp5uEzFX0hg==')
  })

  it('rejects a missing bucket', () => {
    const command = new PutBucketWebsite({ websiteConfiguration: BASIC_CONFIGURATION })
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('rejects a missing configuration', () => {
    const command = new PutBucketWebsite({ bucket: 'bucket-1' })
    expect(() => command.serialize(command.input)).toThrow(
      'missing required field, websiteConfiguration',
    )
  })
})

describe('PutBucketWebsite deserialize', () => {
  it('reads the common fields and drains the empty body', async () => {
    const command = new PutBucketWebsite({ bucket: 'bucket-1', websiteConfiguration: {} })
    const body = new SpyBody()

    const result = await command.deserialize({
      input: { opName: 'Test', method: 'PUT' },
      status: 'OK',
      statusCode: 200,
      headers: { 'x-oss-request-id': 'req-1' },
      body,
    })

    expect(result.statusCode).toBe(200)
    expect(result.requestId).toBe('req-1')
    expect(body.reads).toBe(1)
  })
})

describe('GetBucketWebsite serialize', () => {
  it('sends a bodyless website sub-resource GET with the empty-body MD5', async () => {
    const command = new GetBucketWebsite({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('GetBucketWebsite')
    expect(serialized.method).toBe('GET')
    expect(serialized.parameters).toEqual({ website: '' })
    expect(headersOf(serialized)).toEqual({
      'Content-Type': 'application/xml',
      'Content-MD5': EMPTY_BODY_MD5,
    })
  })

  it('rejects a missing bucket', () => {
    const command = new GetBucketWebsite({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('GetBucketWebsite deserialize', () => {
  it('reads the documents and the routing rules with every mirror option', async () => {
    const command = new GetBucketWebsite({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output(FULL_BODY.slice(FULL_BODY.indexOf('<WebsiteConfiguration>'))),
    )

    expect(result.statusCode).toBe(200)
    expect(result.requestId).toBe('req-1')
    expect(result.websiteConfiguration).toEqual(FULL_CONFIGURATION)
  })

  it('reads the index and error documents', async () => {
    const command = new GetBucketWebsite({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output(BASIC_BODY.slice(BASIC_BODY.indexOf('<WebsiteConfiguration>'))),
    )
    expect(result.websiteConfiguration).toEqual(BASIC_CONFIGURATION)
  })

  it('leaves absent containers undefined', async () => {
    const command = new GetBucketWebsite({ bucket: 'bucket-1' })
    const result = await command.deserialize(output('<WebsiteConfiguration/>'))
    expect(result.websiteConfiguration).toEqual({
      indexDocument: undefined,
      errorDocument: undefined,
      routingRules: undefined,
    })
  })

  it('rejects a body that is not a WebsiteConfiguration', async () => {
    const command = new GetBucketWebsite({ bucket: 'bucket-1' })
    await expect(
      command.deserialize(output('<Error><Code>NoSuchWebsiteConfiguration</Code></Error>')),
    ).rejects.toThrow('expected element type <WebsiteConfiguration> but have <Error>')
  })
})

describe('DeleteBucketWebsite serialize', () => {
  it('sends a bodyless website sub-resource DELETE with the empty-body MD5', async () => {
    const command = new DeleteBucketWebsite({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('DeleteBucketWebsite')
    expect(serialized.method).toBe('DELETE')
    expect(serialized.parameters).toEqual({ website: '' })
    expect(headersOf(serialized)).toEqual({
      'Content-Type': 'application/xml',
      'Content-MD5': EMPTY_BODY_MD5,
    })
  })

  it('rejects a missing bucket', () => {
    const command = new DeleteBucketWebsite({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('DeleteBucketWebsite deserialize', () => {
  it('reads the common fields and drains the empty body', async () => {
    const command = new DeleteBucketWebsite({ bucket: 'bucket-1' })
    const body = new SpyBody()

    const result = await command.deserialize({
      input: { opName: 'Test', method: 'DELETE' },
      status: 'No Content',
      statusCode: 204,
      headers: { 'x-oss-request-id': 'req-1' },
      body,
    })

    expect(result.statusCode).toBe(204)
    expect(result.requestId).toBe('req-1')
    expect(body.reads).toBe(1)
  })
})
