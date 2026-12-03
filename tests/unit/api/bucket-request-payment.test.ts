import { describe, expect, it } from 'vitest'
import {
  GetBucketRequestPayment,
  PutBucketRequestPayment,
} from '../../../src/api/bucket-request-payment.js'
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

describe('PutBucketRequestPayment serialize', () => {
  it('writes the payer with the requestPayment sub-resource and body MD5', async () => {
    const command = new PutBucketRequestPayment({
      bucket: 'bucket-1',
      requestPaymentConfiguration: { payer: 'Requester' },
    })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('PutBucketRequestPayment')
    expect(serialized.method).toBe('PUT')
    expect(serialized.bucket).toBe('bucket-1')
    expect(serialized.parameters).toEqual({ requestPayment: '' })
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<RequestPaymentConfiguration><Payer>Requester</Payer></RequestPaymentConfiguration>',
    )
    expect(headersOf(serialized)['Content-Type']).toBe('application/xml')
    expect(headersOf(serialized)['Content-MD5']).toBe('/0Af5T2KurlS6iDM+4Dg3w==')
  })

  it('writes BucketOwner', async () => {
    const command = new PutBucketRequestPayment({
      bucket: 'bucket-1',
      requestPaymentConfiguration: { payer: 'BucketOwner' },
    })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<RequestPaymentConfiguration><Payer>BucketOwner</Payer></RequestPaymentConfiguration>',
    )
    expect(headersOf(serialized)['Content-MD5']).toBe('QHnUbY5M7S/MveJh+XdOlg==')
  })

  it('keeps the root element when the payer is absent', async () => {
    const command = new PutBucketRequestPayment({
      bucket: 'bucket-1',
      requestPaymentConfiguration: {},
    })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(XML_DECLARATION + '<RequestPaymentConfiguration/>')
    expect(headersOf(serialized)['Content-MD5']).toBe('p3PYmjQ9YQglO18qxY9zqA==')
  })

  it('rejects a missing bucket', () => {
    const command = new PutBucketRequestPayment({ requestPaymentConfiguration: { payer: 'Requester' } })
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('rejects a missing configuration', () => {
    const command = new PutBucketRequestPayment({ bucket: 'bucket-1' })
    expect(() => command.serialize(command.input)).toThrow(
      'missing required field, requestPaymentConfiguration',
    )
  })
})

describe('PutBucketRequestPayment deserialize', () => {
  it('reads the common fields and drains the empty body', async () => {
    const command = new PutBucketRequestPayment({
      bucket: 'bucket-1',
      requestPaymentConfiguration: { payer: 'Requester' },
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

describe('GetBucketRequestPayment serialize', () => {
  it('sends a bodyless requestPayment sub-resource GET with the empty-body MD5', async () => {
    const command = new GetBucketRequestPayment({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('GetBucketRequestPayment')
    expect(serialized.method).toBe('GET')
    expect(serialized.parameters).toEqual({ requestPayment: '' })
    expect(headersOf(serialized)).toEqual({
      'Content-Type': 'application/xml',
      'Content-MD5': EMPTY_BODY_MD5,
    })
  })

  it('rejects a missing bucket', () => {
    const command = new GetBucketRequestPayment({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('GetBucketRequestPayment deserialize', () => {
  it('reads the payer', async () => {
    const command = new GetBucketRequestPayment({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output(
        '<RequestPaymentConfiguration><Payer>Requester</Payer></RequestPaymentConfiguration>',
      ),
    )
    expect(result.requestPaymentConfiguration).toEqual({ payer: 'Requester' })
    expect(result.statusCode).toBe(200)
    expect(result.requestId).toBe('req-1')
  })

  it('rejects a body that is not a RequestPaymentConfiguration', async () => {
    const command = new GetBucketRequestPayment({ bucket: 'bucket-1' })
    await expect(command.deserialize(output('<Error><Code>NoSuchBucket</Code></Error>'))).rejects.toThrow(
      'expected element type <RequestPaymentConfiguration> but have <Error>',
    )
  })
})
