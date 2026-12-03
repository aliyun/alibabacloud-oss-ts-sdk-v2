import { describe, expect, it } from 'vitest'
import {
  GetBucketArchiveDirectRead,
  PutBucketArchiveDirectRead,
} from '../../../src/api/bucket-archive-direct-read.js'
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

describe('PutBucketArchiveDirectRead serialize', () => {
  it('writes Enabled true with the bucketArchiveDirectRead sub-resource and body MD5', async () => {
    const command = new PutBucketArchiveDirectRead({
      bucket: 'bucket-1',
      archiveDirectReadConfiguration: { enabled: true },
    })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('PutBucketArchiveDirectRead')
    expect(serialized.method).toBe('PUT')
    expect(serialized.bucket).toBe('bucket-1')
    expect(serialized.parameters).toEqual({ bucketArchiveDirectRead: '' })
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<ArchiveDirectReadConfiguration><Enabled>true</Enabled></ArchiveDirectReadConfiguration>',
    )
    expect(headersOf(serialized)['Content-Type']).toBe('application/xml')
    expect(headersOf(serialized)['Content-MD5']).toBe('DM47oFuyWa5DovMjrhlq9Q==')
  })

  it('writes Enabled false', async () => {
    const command = new PutBucketArchiveDirectRead({
      bucket: 'bucket-1',
      archiveDirectReadConfiguration: { enabled: false },
    })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<ArchiveDirectReadConfiguration><Enabled>false</Enabled></ArchiveDirectReadConfiguration>',
    )
    expect(headersOf(serialized)['Content-MD5']).toBe('3E43/xgZrsho/KZV8yGVcA==')
  })

  it('keeps the root element when enabled is absent', async () => {
    const command = new PutBucketArchiveDirectRead({
      bucket: 'bucket-1',
      archiveDirectReadConfiguration: {},
    })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(XML_DECLARATION + '<ArchiveDirectReadConfiguration/>')
    expect(headersOf(serialized)['Content-MD5']).toBe('ZB+/5vty2HE4vRfxSgMcWA==')
  })

  it('rejects a missing bucket', () => {
    const command = new PutBucketArchiveDirectRead({
      archiveDirectReadConfiguration: { enabled: true },
    })
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('rejects a missing configuration', () => {
    const command = new PutBucketArchiveDirectRead({ bucket: 'bucket-1' })
    expect(() => command.serialize(command.input)).toThrow(
      'missing required field, archiveDirectReadConfiguration',
    )
  })
})

describe('PutBucketArchiveDirectRead deserialize', () => {
  it('reads the common fields and drains the empty body', async () => {
    const command = new PutBucketArchiveDirectRead({
      bucket: 'bucket-1',
      archiveDirectReadConfiguration: { enabled: true },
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

describe('GetBucketArchiveDirectRead serialize', () => {
  it('sends a bodyless bucketArchiveDirectRead sub-resource GET with the empty-body MD5', async () => {
    const command = new GetBucketArchiveDirectRead({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('GetBucketArchiveDirectRead')
    expect(serialized.method).toBe('GET')
    expect(serialized.parameters).toEqual({ bucketArchiveDirectRead: '' })
    expect(headersOf(serialized)).toEqual({
      'Content-Type': 'application/xml',
      'Content-MD5': EMPTY_BODY_MD5,
    })
  })

  it('rejects a missing bucket', () => {
    const command = new GetBucketArchiveDirectRead({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('GetBucketArchiveDirectRead deserialize', () => {
  it('reads Enabled true as a boolean', async () => {
    const command = new GetBucketArchiveDirectRead({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output(
        '<ArchiveDirectReadConfiguration><Enabled>true</Enabled></ArchiveDirectReadConfiguration>',
      ),
    )
    expect(result.archiveDirectReadConfiguration).toEqual({ enabled: true })
    expect(result.statusCode).toBe(200)
    expect(result.requestId).toBe('req-1')
  })

  it('reads Enabled false as a boolean', async () => {
    const command = new GetBucketArchiveDirectRead({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output(
        '<ArchiveDirectReadConfiguration><Enabled>false</Enabled></ArchiveDirectReadConfiguration>',
      ),
    )
    expect(result.archiveDirectReadConfiguration).toEqual({ enabled: false })
  })

  it('rejects a body that is not an ArchiveDirectReadConfiguration', async () => {
    const command = new GetBucketArchiveDirectRead({ bucket: 'bucket-1' })
    await expect(command.deserialize(output('<Error><Code>NoSuchBucket</Code></Error>'))).rejects.toThrow(
      'expected element type <ArchiveDirectReadConfiguration> but have <Error>',
    )
  })
})
