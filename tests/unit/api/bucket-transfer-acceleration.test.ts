import { describe, expect, it } from 'vitest'
import {
  GetBucketTransferAcceleration,
  PutBucketTransferAcceleration,
} from '../../../src/api/bucket-transfer-acceleration.js'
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

describe('PutBucketTransferAcceleration serialize', () => {
  it('writes Enabled true with the transferAcceleration sub-resource and body MD5', async () => {
    const command = new PutBucketTransferAcceleration({
      bucket: 'bucket-1',
      transferAccelerationConfiguration: { enabled: true },
    })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('PutBucketTransferAcceleration')
    expect(serialized.method).toBe('PUT')
    expect(serialized.bucket).toBe('bucket-1')
    expect(serialized.parameters).toEqual({ transferAcceleration: '' })
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<TransferAccelerationConfiguration><Enabled>true</Enabled></TransferAccelerationConfiguration>',
    )
    expect(headersOf(serialized)['Content-Type']).toBe('application/xml')
    expect(headersOf(serialized)['Content-MD5']).toBe('tUbJM9yHLZhWQMmIUHUoow==')
  })

  it('writes Enabled false', async () => {
    const command = new PutBucketTransferAcceleration({
      bucket: 'bucket-1',
      transferAccelerationConfiguration: { enabled: false },
    })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<TransferAccelerationConfiguration><Enabled>false</Enabled></TransferAccelerationConfiguration>',
    )
    expect(headersOf(serialized)['Content-MD5']).toBe('SQgewix+U7a603RYw5hhVA==')
  })

  it('keeps the root element when enabled is absent', async () => {
    const command = new PutBucketTransferAcceleration({
      bucket: 'bucket-1',
      transferAccelerationConfiguration: {},
    })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(XML_DECLARATION + '<TransferAccelerationConfiguration/>')
    expect(headersOf(serialized)['Content-MD5']).toBe('2bSdJmqQawK7xb5fd2OLCA==')
  })

  it('rejects a missing bucket', () => {
    const command = new PutBucketTransferAcceleration({
      transferAccelerationConfiguration: { enabled: true },
    })
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('rejects a missing configuration', () => {
    const command = new PutBucketTransferAcceleration({ bucket: 'bucket-1' })
    expect(() => command.serialize(command.input)).toThrow(
      'missing required field, transferAccelerationConfiguration',
    )
  })
})

describe('PutBucketTransferAcceleration deserialize', () => {
  it('reads the common fields and drains the empty body', async () => {
    const command = new PutBucketTransferAcceleration({
      bucket: 'bucket-1',
      transferAccelerationConfiguration: { enabled: true },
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

describe('GetBucketTransferAcceleration serialize', () => {
  it('sends a bodyless transferAcceleration sub-resource GET with the empty-body MD5', async () => {
    const command = new GetBucketTransferAcceleration({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('GetBucketTransferAcceleration')
    expect(serialized.method).toBe('GET')
    expect(serialized.parameters).toEqual({ transferAcceleration: '' })
    expect(headersOf(serialized)).toEqual({
      'Content-Type': 'application/xml',
      'Content-MD5': EMPTY_BODY_MD5,
    })
  })

  it('rejects a missing bucket', () => {
    const command = new GetBucketTransferAcceleration({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('GetBucketTransferAcceleration deserialize', () => {
  it('reads Enabled true as a boolean', async () => {
    const command = new GetBucketTransferAcceleration({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output('<TransferAccelerationConfiguration><Enabled>true</Enabled></TransferAccelerationConfiguration>'),
    )
    expect(result.transferAccelerationConfiguration).toEqual({ enabled: true })
    expect(result.statusCode).toBe(200)
    expect(result.requestId).toBe('req-1')
  })

  it('reads Enabled false as a boolean', async () => {
    const command = new GetBucketTransferAcceleration({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output('<TransferAccelerationConfiguration><Enabled>false</Enabled></TransferAccelerationConfiguration>'),
    )
    expect(result.transferAccelerationConfiguration).toEqual({ enabled: false })
  })

  it('leaves Enabled undefined when absent', async () => {
    const command = new GetBucketTransferAcceleration({ bucket: 'bucket-1' })
    const result = await command.deserialize(output('<TransferAccelerationConfiguration/>'))
    expect(result.transferAccelerationConfiguration).toEqual({ enabled: undefined })
  })

  it('rejects a body that is not a TransferAccelerationConfiguration', async () => {
    const command = new GetBucketTransferAcceleration({ bucket: 'bucket-1' })
    await expect(command.deserialize(output('<Error><Code>NoSuchBucket</Code></Error>'))).rejects.toThrow(
      'expected element type <TransferAccelerationConfiguration> but have <Error>',
    )
  })
})
