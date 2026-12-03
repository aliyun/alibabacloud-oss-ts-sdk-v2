import { describe, expect, it } from 'vitest'
import {
  GetBucketAccessMonitor,
  PutBucketAccessMonitor,
} from '../../../src/api/bucket-access-monitor.js'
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

describe('PutBucketAccessMonitor serialize', () => {
  it('writes Enabled with the accessmonitor sub-resource and body MD5', async () => {
    const command = new PutBucketAccessMonitor({
      bucket: 'bucket-1',
      accessMonitorConfiguration: { status: 'Enabled' },
    })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('PutBucketAccessMonitor')
    expect(serialized.method).toBe('PUT')
    expect(serialized.bucket).toBe('bucket-1')
    expect(serialized.parameters).toEqual({ accessmonitor: '' })
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<AccessMonitorConfiguration><Status>Enabled</Status></AccessMonitorConfiguration>',
    )
    expect(headersOf(serialized)['Content-Type']).toBe('application/xml')
    expect(headersOf(serialized)['Content-MD5']).toBe('bR7hmsdhG9k/WPMrBSV2Ow==')
  })

  it('writes Disabled', async () => {
    const command = new PutBucketAccessMonitor({
      bucket: 'bucket-1',
      accessMonitorConfiguration: { status: 'Disabled' },
    })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<AccessMonitorConfiguration><Status>Disabled</Status></AccessMonitorConfiguration>',
    )
    expect(headersOf(serialized)['Content-MD5']).toBe('Hrjzw1LqgnX2kOw3YrzlGA==')
  })

  it('keeps the root element when the status is absent', async () => {
    const command = new PutBucketAccessMonitor({ bucket: 'bucket-1', accessMonitorConfiguration: {} })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(XML_DECLARATION + '<AccessMonitorConfiguration/>')
    expect(headersOf(serialized)['Content-MD5']).toBe('UTzyJaINnInXpQkCVNLeYw==')
  })

  it('rejects a missing bucket', () => {
    const command = new PutBucketAccessMonitor({ accessMonitorConfiguration: { status: 'Enabled' } })
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('rejects a missing configuration', () => {
    const command = new PutBucketAccessMonitor({ bucket: 'bucket-1' })
    expect(() => command.serialize(command.input)).toThrow(
      'missing required field, accessMonitorConfiguration',
    )
  })
})

describe('PutBucketAccessMonitor deserialize', () => {
  it('reads the common fields and drains the empty body', async () => {
    const command = new PutBucketAccessMonitor({
      bucket: 'bucket-1',
      accessMonitorConfiguration: { status: 'Enabled' },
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

describe('GetBucketAccessMonitor serialize', () => {
  it('sends a bodyless accessmonitor sub-resource GET with the empty-body MD5', async () => {
    const command = new GetBucketAccessMonitor({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('GetBucketAccessMonitor')
    expect(serialized.method).toBe('GET')
    expect(serialized.parameters).toEqual({ accessmonitor: '' })
    expect(headersOf(serialized)).toEqual({
      'Content-Type': 'application/xml',
      'Content-MD5': EMPTY_BODY_MD5,
    })
  })

  it('rejects a missing bucket', () => {
    const command = new GetBucketAccessMonitor({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('GetBucketAccessMonitor deserialize', () => {
  it('reads the status', async () => {
    const command = new GetBucketAccessMonitor({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output('<AccessMonitorConfiguration><Status>Enabled</Status></AccessMonitorConfiguration>'),
    )
    expect(result.accessMonitorConfiguration).toEqual({ status: 'Enabled' })
    expect(result.statusCode).toBe(200)
    expect(result.requestId).toBe('req-1')
  })

  it('rejects a body that is not an AccessMonitorConfiguration', async () => {
    const command = new GetBucketAccessMonitor({ bucket: 'bucket-1' })
    await expect(command.deserialize(output('<Error><Code>NoSuchBucket</Code></Error>'))).rejects.toThrow(
      'expected element type <AccessMonitorConfiguration> but have <Error>',
    )
  })
})
