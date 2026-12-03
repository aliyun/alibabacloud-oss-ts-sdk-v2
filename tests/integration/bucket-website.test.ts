import { describe, expect, it } from 'vitest'
import {
  DeleteBucketWebsite,
  GetBucketWebsite,
  ParamRequiredError,
  PutBucketWebsite,
  ServiceError,
} from '../../src/index.js'
import type { Client } from '../../src/index.js'
import type { WebsiteConfiguration } from '../../src/models/bucket-website.js'
import { failure, live, liveBucket, liveClient } from './fixtures/live.js'

const bucket = liveBucket()
const missingBucket = bucket + '-missing'

function basicConfiguration(): WebsiteConfiguration {
  return {
    indexDocument: { suffix: 'index.html', supportSubDir: true, type: 0 },
    errorDocument: { key: 'error.html', httpStatus: 404 },
  }
}

function routingConfiguration(): WebsiteConfiguration {
  return {
    indexDocument: { suffix: 'index.html' },
    routingRules: {
      routingRules: [
        {
          ruleNumber: 1,
          condition: {
            keyPrefixEquals: 'key',
            keySuffixEquals: 'abc/',
            httpErrorCodeReturnedEquals: 404,
            includeHeaders: [
              { key: 'key1', equals: 'value1' },
              { key: 'key2', equals: 'value2' },
            ],
          },
          redirect: {
            mirrorURL: 'http://example.com/',
            enableReplacePrefix: true,
            passQueryString: false,
            mirrorHeaders: {
              passAll: true,
              passes: ['myheader-key1', 'myheader-key2'],
              removes: ['myheader-key3', 'myheader-key4'],
              sets: [
                { key: 'myheader-key5', value: 'myheader-value' },
                { key: 'myheader-key6', value: 'myheader-value2' },
              ],
            },
            mirrorSNI: true,
            replaceKeyPrefixWith: 'abc/',
            redirectType: 'Mirror',
            mirrorPassQueryString: false,
            mirrorFollowRedirect: true,
            mirrorCheckMd5: true,
            mirrorPassOriginalSlashes: true,
            mirrorAllowVideoSnapshot: true,
            mirrorTaggings: {
              taggings: [
                { key: 'tag-key1', value: 'tag-value1' },
                { key: 'tag-key2', value: 'tag-value2' },
              ],
            },
            mirrorAuth: {
              accessKeyId: 'test-access-key-id',
              accessKeySecret: 'test-access-key-secret',
              authType: 'S3V4',
              region: 'cn-hangzhou',
            },
            mirrorDstRegion: 'oss-cn-hangzhou',
            mirrorRole: 'test-role',
            mirrorUsingRole: true,
            mirrorReturnHeaders: {
              returnHeaders: [
                { key: 'header-key1', value: 'header-value1' },
                { key: 'header-key2', value: 'header-value2' },
              ],
            },
            mirrorIsExpressTunnel: true,
            mirrorAllowHeadObject: true,
            transparentMirrorResponseCodes: '404,500',
            mirrorSaveOssMeta: true,
            mirrorAllowGetImageInfo: true,
            mirrorURLProbe: 'http://probe.example.com/',
            mirrorUserLastModified: true,
            mirrorSwitchAllErrors: false,
            mirrorMultiAlternates: {
              mirrorMultiAlternates: [
                {
                  mirrorMultiAlternateNumber: 1,
                  mirrorMultiAlternateURL: 'http://alternate1.example.com/',
                  mirrorMultiAlternateVpcId: 'vpc-alternate-1',
                  mirrorMultiAlternateDstRegion: 'oss-cn-shanghai',
                },
                {
                  mirrorMultiAlternateNumber: 2,
                  mirrorMultiAlternateURL: 'http://alternate2.example.com/',
                  mirrorMultiAlternateVpcId: 'vpc-alternate-2',
                  mirrorMultiAlternateDstRegion: 'oss-cn-beijing',
                },
              ],
            },
          },
          luaConfig: { script: 'test.lua' },
        },
      ],
    },
  }
}

async function readConfiguration(client: Client): Promise<WebsiteConfiguration | undefined> {
  const got = await client.send(new GetBucketWebsite({ bucket }))
  return got.websiteConfiguration
}

async function waitForConfiguration(
  client: Client,
  applied: (configuration: WebsiteConfiguration | undefined) => boolean,
): Promise<WebsiteConfiguration> {
  const deadline = Date.now() + 30_000
  for (;;) {
    const configuration = await readConfiguration(client)
    if (applied(configuration)) return configuration as WebsiteConfiguration
    if (Date.now() >= deadline) throw new Error('website configuration was not applied within 30s')
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }
}

describe.skipIf(!live)('bucket website against the live service', () => {
  const client = liveClient()

  it('sets and reads the index and error documents', async () => {
    const put = await client.send(
      new PutBucketWebsite({ bucket, websiteConfiguration: basicConfiguration() }),
    )
    expect(put.statusCode).toBe(200)
    expect(put.requestId).toHaveLength(24)

    const configuration = await waitForConfiguration(
      client,
      (got) => got?.indexDocument?.suffix === 'index.html',
    )
    expect(configuration.indexDocument).toEqual({
      suffix: 'index.html',
      supportSubDir: true,
      type: 0,
    })
    expect(configuration.errorDocument).toEqual({ key: 'error.html', httpStatus: 404 })

    const got = await client.send(new GetBucketWebsite({ bucket }))
    expect(got.statusCode).toBe(200)
    expect(got.requestId).toHaveLength(24)
  })

  it('sets and reads a mirroring routing rule with its nested configuration', async () => {
    const put = await client.send(
      new PutBucketWebsite({ bucket, websiteConfiguration: routingConfiguration() }),
    )
    expect(put.statusCode).toBe(200)

    const configuration = await waitForConfiguration(
      client,
      (got) => got?.routingRules?.routingRules?.[0]?.redirect?.redirectType === 'Mirror',
    )
    const rule = configuration.routingRules?.routingRules?.[0]
    expect(rule?.ruleNumber).toBe(1)
    expect(rule?.condition?.keyPrefixEquals).toBe('key')
    expect(rule?.condition?.keySuffixEquals).toBe('abc/')
    expect(rule?.condition?.httpErrorCodeReturnedEquals).toBe(404)
    expect(rule?.condition?.includeHeaders).toEqual([
      { key: 'key1', equals: 'value1', startsWith: undefined, endsWith: undefined },
      { key: 'key2', equals: 'value2', startsWith: undefined, endsWith: undefined },
    ])
    expect(rule?.luaConfig?.script).toBe('test.lua')

    const redirect = rule?.redirect
    expect(redirect?.mirrorURL).toBe('http://example.com/')
    expect(redirect?.enableReplacePrefix).toBe(true)
    expect(redirect?.passQueryString).toBe(false)
    expect(redirect?.replaceKeyPrefixWith).toBe('abc/')
    expect(redirect?.mirrorFollowRedirect).toBe(true)
    expect(redirect?.mirrorCheckMd5).toBe(true)
    expect(redirect?.mirrorPassOriginalSlashes).toBe(true)
    expect(redirect?.mirrorAllowVideoSnapshot).toBe(true)
    expect(redirect?.mirrorHeaders?.passAll).toBe(true)
    expect(redirect?.mirrorHeaders?.passes).toEqual(['myheader-key1', 'myheader-key2'])
    expect(redirect?.mirrorHeaders?.removes).toEqual(['myheader-key3', 'myheader-key4'])
    expect(redirect?.mirrorHeaders?.sets).toEqual([
      { key: 'myheader-key5', value: 'myheader-value' },
      { key: 'myheader-key6', value: 'myheader-value2' },
    ])
    expect(redirect?.mirrorTaggings?.taggings).toEqual([
      { key: 'tag-key1', value: 'tag-value1' },
      { key: 'tag-key2', value: 'tag-value2' },
    ])
    expect(redirect?.mirrorAuth?.accessKeyId).toBe('test-access-key-id')
    expect(redirect?.mirrorAuth?.authType).toBe('S3V4')
    expect(redirect?.mirrorAuth?.region).toBe('cn-hangzhou')
    expect(redirect?.mirrorDstRegion).toBe('oss-cn-hangzhou')
    expect(redirect?.mirrorRole).toBe('test-role')
    expect(redirect?.mirrorUsingRole).toBe(true)
    expect(redirect?.mirrorReturnHeaders?.returnHeaders).toEqual([
      { key: 'header-key1', value: 'header-value1' },
      { key: 'header-key2', value: 'header-value2' },
    ])
    expect(redirect?.mirrorIsExpressTunnel).toBe(true)
    expect(redirect?.mirrorAllowHeadObject).toBe(true)
    expect(redirect?.transparentMirrorResponseCodes).toBe('404,500')
    expect(redirect?.mirrorSaveOssMeta).toBe(true)
    expect(redirect?.mirrorAllowGetImageInfo).toBe(true)
    expect(redirect?.mirrorURLProbe).toBe('http://probe.example.com/')
    expect(redirect?.mirrorUserLastModified).toBe(true)
    expect(redirect?.mirrorSwitchAllErrors).toBe(false)
    expect(redirect?.mirrorMultiAlternates?.mirrorMultiAlternates).toEqual([
      {
        mirrorMultiAlternateNumber: 1,
        mirrorMultiAlternateURL: 'http://alternate1.example.com/',
        mirrorMultiAlternateVpcId: 'vpc-alternate-1',
        mirrorMultiAlternateDstRegion: 'oss-cn-shanghai',
      },
      {
        mirrorMultiAlternateNumber: 2,
        mirrorMultiAlternateURL: 'http://alternate2.example.com/',
        mirrorMultiAlternateVpcId: 'vpc-alternate-2',
        mirrorMultiAlternateDstRegion: 'oss-cn-beijing',
      },
    ])
  })

  it('deletes the website configuration', async () => {
    await client.send(new PutBucketWebsite({ bucket, websiteConfiguration: basicConfiguration() }))
    const deleted = await client.send(new DeleteBucketWebsite({ bucket }))
    expect(deleted.statusCode).toBe(204)
    expect(deleted.requestId).toHaveLength(24)

    const error = await failure(client.send(new GetBucketWebsite({ bucket })), ServiceError)
    expect(error.statusCode).toBe(404)
  })

  it('rejects a missing configuration before sending the request', async () => {
    const error = await failure(
      client.send(new PutBucketWebsite({ bucket })),
      ParamRequiredError,
    )
    expect(error.message).toContain('missing required field, websiteConfiguration')
  })

  it('reports NoSuchBucket for a bucket that does not exist', async () => {
    const get = await failure(
      client.send(new GetBucketWebsite({ bucket: missingBucket })),
      ServiceError,
    )
    expect(get.statusCode).toBe(404)
    expect(get.code).toBe('NoSuchBucket')

    const put = await failure(
      client.send(
        new PutBucketWebsite({ bucket: missingBucket, websiteConfiguration: basicConfiguration() }),
      ),
      ServiceError,
    )
    expect(put.statusCode).toBe(404)
    expect(put.code).toBe('NoSuchBucket')

    const del = await failure(
      client.send(new DeleteBucketWebsite({ bucket: missingBucket })),
      ServiceError,
    )
    expect(del.statusCode).toBe(404)
    expect(del.code).toBe('NoSuchBucket')
  })

  it('reports invalid credentials as a ServiceError with the service code', async () => {
    const wrong = liveClient({ id: 'invalid-ak', secret: 'invalid-sk' })
    const error = await failure(wrong.send(new GetBucketWebsite({ bucket })), ServiceError)
    expect(error.statusCode).toBe(403)
    expect(error.code).toBe('InvalidAccessKeyId')
  })
})
