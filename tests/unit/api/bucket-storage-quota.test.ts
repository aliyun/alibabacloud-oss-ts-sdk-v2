import { describe, expect, it } from 'vitest'
import {
  DeleteBucketStorageQuota,
  GetBucketStorageQuota,
  PutBucketStorageQuota,
} from '../../../src/api/bucket-storage-quota.js'
import type { OperationOutput } from '../../../src/types.js'
import { SpyBody, textBody } from '../../fixtures/mock-transport.js'
import { headersOf } from '../../fixtures/serialized-headers.js'

const EMPTY_BODY_MD5 = '1B2M2Y8AsgTpgAmY7PhCfg=='
const XML_DECLARATION = '<?xml version="1.0" encoding="UTF-8"?>'

function output(body: string, statusCode = 200): OperationOutput {
  return {
    input: { opName: 'Test', method: 'GET' },
    status: 'OK',
    statusCode,
    headers: { 'x-oss-request-id': 'req-1' },
    body: textBody(body),
  }
}

describe('PutBucketStorageQuota serialize', () => {
  it('writes a Strict quota with the quota sub-resource and body MD5', async () => {
    const command = new PutBucketStorageQuota({
      bucket: 'bucket-1',
      quotaConfiguration: { storageQuota: 10737418240, mode: 'Strict' },
    })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('PutBucketStorageQuota')
    expect(serialized.method).toBe('PUT')
    expect(serialized.bucket).toBe('bucket-1')
    expect(serialized.parameters).toEqual({ quota: '' })
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<QuotaConfiguration><StorageQuota>10737418240</StorageQuota>' +
        '<Mode>Strict</Mode></QuotaConfiguration>',
    )
    expect(headersOf(serialized)['Content-Type']).toBe('application/xml')
    expect(headersOf(serialized)['Content-MD5']).toBe('uSlOve3Id1+jaXnpRdwuNw==')
  })

  it('writes a Warning quota', async () => {
    const command = new PutBucketStorageQuota({
      bucket: 'bucket-1',
      quotaConfiguration: { storageQuota: 1024, mode: 'Warning' },
    })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<QuotaConfiguration><StorageQuota>1024</StorageQuota>' +
        '<Mode>Warning</Mode></QuotaConfiguration>',
    )
    expect(headersOf(serialized)['Content-MD5']).toBe('bQRLb1bIB932cmAtKvezrA==')
  })

  it('keeps the root element when the configuration is empty', async () => {
    const command = new PutBucketStorageQuota({ bucket: 'bucket-1', quotaConfiguration: {} })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(XML_DECLARATION + '<QuotaConfiguration/>')
    expect(headersOf(serialized)['Content-MD5']).toBe('StUd0SLuM+ie6/HpmrkK3g==')
  })

  it('rejects a missing bucket', () => {
    const command = new PutBucketStorageQuota({
      quotaConfiguration: { storageQuota: 1024, mode: 'Strict' },
    })
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('rejects a missing configuration', () => {
    const command = new PutBucketStorageQuota({ bucket: 'bucket-1' })
    expect(() => command.serialize(command.input)).toThrow(
      'missing required field, quotaConfiguration',
    )
  })
})

describe('PutBucketStorageQuota deserialize', () => {
  it('reads the common fields and drains the empty body', async () => {
    const command = new PutBucketStorageQuota({
      bucket: 'bucket-1',
      quotaConfiguration: { storageQuota: 1024 },
    })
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

describe('GetBucketStorageQuota serialize', () => {
  it('sends a bodyless quota sub-resource GET with the empty-body MD5', async () => {
    const command = new GetBucketStorageQuota({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('GetBucketStorageQuota')
    expect(serialized.method).toBe('GET')
    expect(serialized.parameters).toEqual({ quota: '' })
    expect(headersOf(serialized)).toEqual({
      'Content-Type': 'application/xml',
      'Content-MD5': EMPTY_BODY_MD5,
    })
  })

  it('rejects a missing bucket', () => {
    const command = new GetBucketStorageQuota({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('GetBucketStorageQuota deserialize', () => {
  it('reads the quota, the mode and the current usage as numbers', async () => {
    const command = new GetBucketStorageQuota({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output(
        '<QuotaConfiguration><StorageQuota>10737418240</StorageQuota><Mode>Strict</Mode>' +
          '<CurrentUsage>2048</CurrentUsage></QuotaConfiguration>',
      ),
    )
    expect(result.quotaConfiguration).toEqual({
      storageQuota: 10737418240,
      mode: 'Strict',
      currentUsage: 2048,
    })
    expect(result.statusCode).toBe(200)
    expect(result.requestId).toBe('req-1')
  })

  it('leaves absent fields undefined', async () => {
    const command = new GetBucketStorageQuota({ bucket: 'bucket-1' })
    const result = await command.deserialize(output('<QuotaConfiguration/>'))
    expect(result.quotaConfiguration).toEqual({
      storageQuota: undefined,
      mode: undefined,
      currentUsage: undefined,
    })
  })

  it('rejects a body that is not a QuotaConfiguration', async () => {
    const command = new GetBucketStorageQuota({ bucket: 'bucket-1' })
    await expect(command.deserialize(output('<Error><Code>NoSuchBucket</Code></Error>'))).rejects.toThrow(
      'expected element type <QuotaConfiguration> but have <Error>',
    )
  })
})

describe('DeleteBucketStorageQuota serialize', () => {
  it('sends a bodyless quota sub-resource DELETE with the empty-body MD5', async () => {
    const command = new DeleteBucketStorageQuota({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('DeleteBucketStorageQuota')
    expect(serialized.method).toBe('DELETE')
    expect(serialized.parameters).toEqual({ quota: '' })
    expect(headersOf(serialized)).toEqual({
      'Content-Type': 'application/xml',
      'Content-MD5': EMPTY_BODY_MD5,
    })
  })

  it('rejects a missing bucket', () => {
    const command = new DeleteBucketStorageQuota({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('DeleteBucketStorageQuota deserialize', () => {
  it('reads the common fields and drains the empty 204 body', async () => {
    const command = new DeleteBucketStorageQuota({ bucket: 'bucket-1' })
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
