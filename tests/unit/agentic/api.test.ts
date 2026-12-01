import { describe, expect, it } from 'vitest'
import {
  CreateAgenticBucket,
  DeleteAgenticBucket,
  DeleteAgenticBucketEncryption,
  DeleteAgenticBucketPolicy,
  DeleteAgenticBucketPublicAccessBlock,
  DeleteAgenticBucketStorageQuota,
  GetAgenticBucket,
  GetAgenticBucketAcl,
  GetAgenticBucketEncryption,
  GetAgenticBucketPolicy,
  GetAgenticBucketPublicAccessBlock,
  GetAgenticBucketStorageQuota,
  GetAgenticBucketVersioning,
  ListAgenticBuckets,
  ListBucketSpaces,
  PutAgenticBucketAcl,
  PutAgenticBucketEncryption,
  PutAgenticBucketPolicy,
  PutAgenticBucketPublicAccessBlock,
  PutAgenticBucketStatus,
  PutAgenticBucketStorageQuota,
  PutAgenticBucketVersioning,
} from '../../../src/agentic/index.js'
import { ParamRequiredError } from '../../../src/error/types.js'
import { toBase64 } from '../../../src/utils/base64.js'
import { utf8Encode } from '../../../src/utils/bytes.js'
import { md5 } from '../../../src/utils/md5.js'
import { SpyBody, textBody } from '../../fixtures/mock-transport.js'
import { headersOf } from '../../fixtures/serialized-headers.js'
import type { OperationOutput } from '../../../src/types.js'

const EMPTY_BODY_MD5 = '1B2M2Y8AsgTpgAmY7PhCfg=='
const XML_DECLARATION = '<?xml version="1.0" encoding="UTF-8"?>'

function md5Of(body: string): string {
  return toBase64(md5(utf8Encode(body)))
}

function output(body?: string): OperationOutput {
  return {
    input: { opName: 'Test', method: 'GET' },
    status: 'OK',
    statusCode: 200,
    headers: { 'x-oss-request-id': 'req-1' },
    body: body === undefined ? undefined : textBody(body),
  }
}

describe('CreateAgenticBucket', () => {
  it('sends the agenticBucket sub-resource and the configuration body', async () => {
    const command = new CreateAgenticBucket({
      bucket: 'my-agentic',
      createAgenticBucketConfiguration: { storageClass: 'Standard', dataRedundancyType: 'LRS' },
    })
    const serialized = await command.serialize(command.input)

    const body =
      XML_DECLARATION +
      '<CreateAgenticBucketConfiguration><StorageClass>Standard</StorageClass>' +
      '<DataRedundancyType>LRS</DataRedundancyType></CreateAgenticBucketConfiguration>'
    expect(serialized.opName).toBe('CreateAgenticBucket')
    expect(serialized.method).toBe('PUT')
    expect(serialized.bucket).toBe('my-agentic')
    expect(serialized.parameters).toEqual({ agenticBucket: '' })
    expect(serialized.opMetadata).toEqual({ subResource: ['agenticBucket'] })
    expect(serialized.body).toBe(body)
    expect(headersOf(serialized)).toEqual({ 'Content-Type': 'application/xml', 'Content-MD5': md5Of(body) })
  })

  it('sends the empty-body MD5 when no configuration is set', async () => {
    const command = new CreateAgenticBucket({ bucket: 'my-agentic' })
    const serialized = await command.serialize(command.input)

    expect(serialized.body).toBeUndefined()
    expect(headersOf(serialized)['Content-MD5']).toBe(EMPTY_BODY_MD5)
  })

  it('rejects a missing bucket', () => {
    const command = new CreateAgenticBucket({})
    expect(() => command.serialize(command.input)).toThrow(ParamRequiredError)
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('discards the response body', async () => {
    const body = new SpyBody()
    const result = await new CreateAgenticBucket({ bucket: 'my-agentic' }).deserialize({ ...output(), body })

    expect(result.statusCode).toBe(200)
    expect(result.requestId).toBe('req-1')
    expect(body.reads).toBe(1)
  })
})

describe('DeleteAgenticBucket', () => {
  it('sends the agenticBucket sub-resource with the octet-stream content type', async () => {
    const serialized = await new DeleteAgenticBucket({ bucket: 'my-agentic' }).serialize({ bucket: 'my-agentic' })

    expect(serialized.method).toBe('DELETE')
    expect(serialized.parameters).toEqual({ agenticBucket: '' })
    expect(headersOf(serialized)).toEqual({ 'Content-Type': 'application/octet-stream', 'Content-MD5': EMPTY_BODY_MD5 })
    expect(serialized.body).toBeUndefined()
  })

  it('rejects a missing bucket', () => {
    const command = new DeleteAgenticBucket({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('GetAgenticBucket', () => {
  it('deserializes the bucket information, including the nested encryption rule', async () => {
    const result = await new GetAgenticBucket({ bucket: 'my-agentic' }).deserialize(
      output(
        XML_DECLARATION +
          '<AgenticBucketInfo>' +
          '<Name>my-agentic-1234567890123456-cn-hangzhou-ab-apsr</Name>' +
          '<Owner>1234567890123456</Owner>' +
          '<Region>cn-hangzhou</Region>' +
          '<StorageClass>Standard</StorageClass>' +
          '<DataRedundancyType>LRS</DataRedundancyType>' +
          '<Status>enabled</Status>' +
          '<BucketResourceType>AgenticBucket</BucketResourceType>' +
          '<CreateTime>Mon, 01 Jan 2024 00:00:00 GMT</CreateTime>' +
          '<ACL>private</ACL>' +
          '<PublicAccessBlock>true</PublicAccessBlock>' +
          '<Versioning>Enabled</Versioning>' +
          '<BucketPolicy>{"Version":"1"}</BucketPolicy>' +
          '<ServerSideEncryptionRule><ApplyServerSideEncryptionByDefault>' +
          '<SSEAlgorithm>AES256</SSEAlgorithm></ApplyServerSideEncryptionByDefault></ServerSideEncryptionRule>' +
          '</AgenticBucketInfo>',
      ),
    )

    expect(result.agenticBucketInfo).toEqual({
      name: 'my-agentic-1234567890123456-cn-hangzhou-ab-apsr',
      owner: '1234567890123456',
      region: 'cn-hangzhou',
      storageClass: 'Standard',
      dataRedundancyType: 'LRS',
      status: 'enabled',
      bucketResourceType: 'AgenticBucket',
      createTime: new Date(Date.UTC(2024, 0, 1)),
      acl: 'private',
      publicAccessBlock: 'true',
      serverSideEncryptionRule: { sseAlgorithm: 'AES256', kmsMasterKeyId: undefined, kmsDataEncryption: undefined },
      versioning: 'Enabled',
      bucketPolicy: '{"Version":"1"}',
    })
  })

  it('rejects a body that is not an AgenticBucketInfo', async () => {
    await expect(
      new GetAgenticBucket({ bucket: 'my-agentic' }).deserialize(output(XML_DECLARATION + '<Other/>')),
    ).rejects.toThrow('expected element type <AgenticBucketInfo> but have <Other>')
  })
})

describe('PutAgenticBucketStatus', () => {
  it('sends the status and agenticBucket sub-resources and the status body', async () => {
    const body = XML_DECLARATION + '<AgenticBucketStatus><Status>enabled</Status></AgenticBucketStatus>'
    const serialized = await new PutAgenticBucketStatus({
      bucket: 'my-agentic',
      agenticBucketStatus: { status: 'enabled' },
    }).serialize({ bucket: 'my-agentic', agenticBucketStatus: { status: 'enabled' } })

    expect(serialized.method).toBe('PUT')
    expect(serialized.parameters).toEqual({ agenticBucket: '', status: '' })
    expect(serialized.opMetadata).toEqual({ subResource: ['agenticBucket', 'status'] })
    expect(serialized.body).toBe(body)
    expect(headersOf(serialized)['Content-MD5']).toBe(md5Of(body))
  })

  it('rejects a missing status configuration', () => {
    const command = new PutAgenticBucketStatus({ bucket: 'my-agentic' })
    expect(() => command.serialize(command.input)).toThrow('missing required field, agenticBucketStatus')
  })
})

describe('ListAgenticBuckets', () => {
  it('sends the cursor and page size with the agenticBucket sub-resource', async () => {
    const serialized = await new ListAgenticBuckets({ continuationToken: 'token1', maxKeys: 10 }).serialize({
      continuationToken: 'token1',
      maxKeys: 10,
    })

    expect(serialized.method).toBe('GET')
    expect(serialized.bucket).toBeUndefined()
    expect(serialized.parameters).toEqual({ agenticBucket: '', 'continuation-token': 'token1', 'max-keys': '10' })
  })

  it('deserializes the bucket summaries and the continuation cursor', async () => {
    const result = await new ListAgenticBuckets({}).deserialize(
      output(
        XML_DECLARATION +
          '<ListAgenticBucketsResult>' +
          '<Region>cn-hangzhou</Region><Owner>1234567890123456</Owner>' +
          '<IsTruncated>true</IsTruncated>' +
          '<ContinuationToken>token1</ContinuationToken><NextContinuationToken>token2</NextContinuationToken>' +
          '<AgenticBuckets>' +
          '<AgenticBucket><Name>agentic-1</Name><StorageClass>Standard</StorageClass>' +
          '<DataRedundancyType>LRS</DataRedundancyType>' +
          '<CreateTime>Mon, 01 Jan 2024 00:00:00 GMT</CreateTime></AgenticBucket>' +
          '<AgenticBucket><Name>agentic-2</Name><StorageClass>IA</StorageClass>' +
          '<DataRedundancyType>ZRS</DataRedundancyType></AgenticBucket>' +
          '</AgenticBuckets></ListAgenticBucketsResult>',
      ),
    )

    expect(result.region).toBe('cn-hangzhou')
    expect(result.owner).toBe('1234567890123456')
    expect(result.isTruncated).toBe(true)
    expect(result.continuationToken).toBe('token1')
    expect(result.nextContinuationToken).toBe('token2')
    expect(result.agenticBuckets).toEqual([
      {
        name: 'agentic-1',
        storageClass: 'Standard',
        dataRedundancyType: 'LRS',
        createTime: new Date(Date.UTC(2024, 0, 1)),
      },
      { name: 'agentic-2', storageClass: 'IA', dataRedundancyType: 'ZRS', createTime: undefined },
    ])
  })
})

describe('ListBucketSpaces', () => {
  it('sends the agenticBucket and bucketSpace sub-resources with the listing parameters', async () => {
    const serialized = await new ListBucketSpaces({
      bucket: 'my-agentic',
      prefix: 'sandbox-',
      continuationToken: 'token1',
      startAfter: 'sandbox-000',
      maxKeys: 20,
    }).serialize({
      bucket: 'my-agentic',
      prefix: 'sandbox-',
      continuationToken: 'token1',
      startAfter: 'sandbox-000',
      maxKeys: 20,
    })

    expect(serialized.bucket).toBe('my-agentic')
    expect(serialized.parameters).toEqual({
      agenticBucket: '',
      bucketSpace: '',
      prefix: 'sandbox-',
      'continuation-token': 'token1',
      'start-after': 'sandbox-000',
      'max-keys': '20',
    })
    expect(serialized.opMetadata).toEqual({ subResource: ['agenticBucket', 'bucketSpace'] })
  })

  it('rejects a missing bucket', () => {
    const command = new ListBucketSpaces({ prefix: 'sandbox-' })
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('deserializes the owner and the bucket space summaries', async () => {
    const result = await new ListBucketSpaces({ bucket: 'my-agentic' }).deserialize(
      output(
        XML_DECLARATION +
          '<ListBucketSpacesResult>' +
          '<Owner><ID>1234567890123456</ID><DisplayName>owner-name</DisplayName></Owner>' +
          '<Prefix>sandbox-</Prefix><MaxKeys>20</MaxKeys><StartAfter>sandbox-000</StartAfter>' +
          '<IsTruncated>false</IsTruncated>' +
          '<BucketSpaces><BucketSpace><Name>sandbox-001</Name><Location>oss-cn-hangzhou</Location>' +
          '<CreationDate>Mon, 01 Jan 2024 00:00:00 GMT</CreationDate>' +
          '<StorageClass>Standard</StorageClass></BucketSpace></BucketSpaces>' +
          '</ListBucketSpacesResult>',
      ),
    )

    expect(result.owner).toEqual({ id: '1234567890123456', displayName: 'owner-name' })
    expect(result.prefix).toBe('sandbox-')
    expect(result.maxKeys).toBe(20)
    expect(result.startAfter).toBe('sandbox-000')
    expect(result.isTruncated).toBe(false)
    expect(result.bucketSpaces).toEqual([
      { name: 'sandbox-001', location: 'oss-cn-hangzhou', creationDate: new Date(Date.UTC(2024, 0, 1)), storageClass: 'Standard' },
    ])
  })
})

describe('Agentic bucket ACL', () => {
  it('sends the acl header with the agenticBucket and acl sub-resources', async () => {
    const serialized = await new PutAgenticBucketAcl({ bucket: 'my-agentic', acl: 'public-read' }).serialize({
      bucket: 'my-agentic',
      acl: 'public-read',
    })

    expect(serialized.parameters).toEqual({ agenticBucket: '', acl: '' })
    expect(headersOf(serialized)).toEqual({
      'x-oss-acl': 'public-read',
      'Content-Type': 'application/xml',
      'Content-MD5': EMPTY_BODY_MD5,
    })
  })

  it('rejects a missing acl', () => {
    const command = new PutAgenticBucketAcl({ bucket: 'my-agentic' })
    expect(() => command.serialize(command.input)).toThrow('missing required field, acl')
  })

  it('deserializes the grant and owner', async () => {
    const result = await new GetAgenticBucketAcl({ bucket: 'my-agentic' }).deserialize(
      output(
        XML_DECLARATION +
          '<AccessControlPolicy>' +
          '<Owner><ID>1234567890123456</ID><DisplayName>owner-name</DisplayName></Owner>' +
          '<AccessControlList><Grant>private</Grant></AccessControlList>' +
          '</AccessControlPolicy>',
      ),
    )

    expect(result.acl).toBe('private')
    expect(result.owner).toEqual({ id: '1234567890123456', displayName: 'owner-name' })
  })
})

describe('Agentic bucket encryption', () => {
  it('nests the rule under ApplyServerSideEncryptionByDefault, as the service expects', async () => {
    const body =
      XML_DECLARATION +
      '<ServerSideEncryptionRule><ApplyServerSideEncryptionByDefault>' +
      '<SSEAlgorithm>KMS</SSEAlgorithm><KMSMasterKeyID>key-1</KMSMasterKeyID>' +
      '<KMSDataEncryption>SM4</KMSDataEncryption>' +
      '</ApplyServerSideEncryptionByDefault></ServerSideEncryptionRule>'
    const serialized = await new PutAgenticBucketEncryption({
      bucket: 'my-agentic',
      serverSideEncryptionRule: { sseAlgorithm: 'KMS', kmsMasterKeyId: 'key-1', kmsDataEncryption: 'SM4' },
    }).serialize({
      bucket: 'my-agentic',
      serverSideEncryptionRule: { sseAlgorithm: 'KMS', kmsMasterKeyId: 'key-1', kmsDataEncryption: 'SM4' },
    })

    expect(serialized.parameters).toEqual({ agenticBucket: '', encryption: '' })
    expect(serialized.body).toBe(body)
    expect(headersOf(serialized)['Content-MD5']).toBe(md5Of(body))
  })

  it('rejects a missing rule', () => {
    const command = new PutAgenticBucketEncryption({ bucket: 'my-agentic' })
    expect(() => command.serialize(command.input)).toThrow('missing required field, serverSideEncryptionRule')
  })

  it('deserializes the nested rule', async () => {
    const result = await new GetAgenticBucketEncryption({ bucket: 'my-agentic' }).deserialize(
      output(
        XML_DECLARATION +
          '<ServerSideEncryptionRule><ApplyServerSideEncryptionByDefault>' +
          '<SSEAlgorithm>KMS</SSEAlgorithm><KMSMasterKeyID>key-1</KMSMasterKeyID>' +
          '</ApplyServerSideEncryptionByDefault></ServerSideEncryptionRule>',
      ),
    )

    expect(result.serverSideEncryptionRule).toEqual({
      sseAlgorithm: 'KMS',
      kmsMasterKeyId: 'key-1',
      kmsDataEncryption: undefined,
    })
  })

  it('deletes the rule with both sub-resources', async () => {
    const serialized = await new DeleteAgenticBucketEncryption({ bucket: 'my-agentic' }).serialize({
      bucket: 'my-agentic',
    })
    expect(serialized.method).toBe('DELETE')
    expect(serialized.parameters).toEqual({ agenticBucket: '', encryption: '' })
  })
})

describe('Agentic bucket policy', () => {
  const policy = JSON.stringify({ Version: '1' })

  it('sends the policy as a JSON body with its MD5', async () => {
    const serialized = await new PutAgenticBucketPolicy({ bucket: 'my-agentic', body: policy }).serialize({
      bucket: 'my-agentic',
      body: policy,
    })

    expect(serialized.method).toBe('PUT')
    expect(serialized.body).toBe(policy)
    expect(serialized.parameters).toEqual({ agenticBucket: '', policy: '' })
    expect(headersOf(serialized)).toEqual({
      'Content-Type': 'application/json',
      'Content-MD5': md5Of(policy),
    })
  })

  it('rejects a missing body', () => {
    const command = new PutAgenticBucketPolicy({ bucket: 'my-agentic' })
    expect(() => command.serialize(command.input)).toThrow('missing required field, body')
  })

  it('returns the policy text as the body, or an empty string when absent', async () => {
    const present = await new GetAgenticBucketPolicy({ bucket: 'my-agentic' }).deserialize(output(policy))
    expect(present.policy).toBe(policy)

    const absent = await new GetAgenticBucketPolicy({ bucket: 'my-agentic' }).deserialize(output())
    expect(absent.policy).toBe('')
  })

  it('deletes the policy with both sub-resources', async () => {
    const serialized = await new DeleteAgenticBucketPolicy({ bucket: 'my-agentic' }).serialize({
      bucket: 'my-agentic',
    })
    expect(serialized.parameters).toEqual({ agenticBucket: '', policy: '' })
  })
})

describe('Agentic bucket Block Public Access', () => {
  it('sends the configuration body', async () => {
    const body =
      XML_DECLARATION + '<PublicAccessBlockConfiguration><BlockPublicAccess>true</BlockPublicAccess></PublicAccessBlockConfiguration>'
    const serialized = await new PutAgenticBucketPublicAccessBlock({
      bucket: 'my-agentic',
      publicAccessBlockConfiguration: { blockPublicAccess: true },
    }).serialize({ bucket: 'my-agentic', publicAccessBlockConfiguration: { blockPublicAccess: true } })

    expect(serialized.parameters).toEqual({ agenticBucket: '', publicAccessBlock: '' })
    expect(serialized.body).toBe(body)
  })

  it('rejects a missing configuration', () => {
    const command = new PutAgenticBucketPublicAccessBlock({ bucket: 'my-agentic' })
    expect(() => command.serialize(command.input)).toThrow('missing required field, publicAccessBlockConfiguration')
  })

  it('deserializes the configuration', async () => {
    const result = await new GetAgenticBucketPublicAccessBlock({ bucket: 'my-agentic' }).deserialize(
      output(XML_DECLARATION + '<PublicAccessBlockConfiguration><BlockPublicAccess>false</BlockPublicAccess></PublicAccessBlockConfiguration>'),
    )
    expect(result.publicAccessBlockConfiguration).toEqual({ blockPublicAccess: false })
  })

  it('deletes the configuration with both sub-resources', async () => {
    const serialized = await new DeleteAgenticBucketPublicAccessBlock({ bucket: 'my-agentic' }).serialize({
      bucket: 'my-agentic',
    })
    expect(serialized.parameters).toEqual({ agenticBucket: '', publicAccessBlock: '' })
  })
})

describe('Agentic bucket versioning', () => {
  it('sends the versioning configuration body', async () => {
    const body = XML_DECLARATION + '<VersioningConfiguration><Status>Enabled</Status></VersioningConfiguration>'
    const serialized = await new PutAgenticBucketVersioning({
      bucket: 'my-agentic',
      versioningConfiguration: { status: 'Enabled' },
    }).serialize({ bucket: 'my-agentic', versioningConfiguration: { status: 'Enabled' } })

    expect(serialized.parameters).toEqual({ agenticBucket: '', versioning: '' })
    expect(serialized.body).toBe(body)
  })

  it('rejects a missing configuration', () => {
    const command = new PutAgenticBucketVersioning({ bucket: 'my-agentic' })
    expect(() => command.serialize(command.input)).toThrow('missing required field, versioningConfiguration')
  })

  it('deserializes the versioning state', async () => {
    const result = await new GetAgenticBucketVersioning({ bucket: 'my-agentic' }).deserialize(
      output(XML_DECLARATION + '<VersioningConfiguration><Status>Suspended</Status></VersioningConfiguration>'),
    )
    expect(result.versioningConfiguration).toEqual({ status: 'Suspended' })
  })
})

describe('Agentic bucket storage quota', () => {
  it('sends the quota configuration body', async () => {
    const body =
      XML_DECLARATION +
      '<QuotaConfiguration><StorageQuota>10737418240</StorageQuota><Mode>Strict</Mode></QuotaConfiguration>'
    const serialized = await new PutAgenticBucketStorageQuota({
      bucket: 'my-agentic',
      quotaConfiguration: { storageQuota: 10737418240, mode: 'Strict' },
    }).serialize({ bucket: 'my-agentic', quotaConfiguration: { storageQuota: 10737418240, mode: 'Strict' } })

    expect(serialized.parameters).toEqual({ agenticBucket: '', quota: '' })
    expect(serialized.body).toBe(body)
  })

  it('rejects a missing configuration', () => {
    const command = new PutAgenticBucketStorageQuota({ bucket: 'my-agentic' })
    expect(() => command.serialize(command.input)).toThrow('missing required field, quotaConfiguration')
  })

  it('deserializes the usage the service reports', async () => {
    const result = await new GetAgenticBucketStorageQuota({ bucket: 'my-agentic' }).deserialize(
      output(
        XML_DECLARATION +
          '<QuotaConfiguration><Mode>Warning</Mode><StorageQuota>10737418240</StorageQuota>' +
          '<CurrentUsage>1049600</CurrentUsage></QuotaConfiguration>',
      ),
    )
    expect(result.quotaConfiguration).toEqual({
      storageQuota: 10737418240,
      mode: 'Warning',
      currentUsage: 1049600,
    })
  })

  it('deletes the quota with both sub-resources', async () => {
    const serialized = await new DeleteAgenticBucketStorageQuota({ bucket: 'my-agentic' }).serialize({
      bucket: 'my-agentic',
    })
    expect(serialized.parameters).toEqual({ agenticBucket: '', quota: '' })
  })
})
