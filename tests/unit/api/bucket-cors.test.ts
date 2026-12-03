import { describe, expect, it } from 'vitest'
import { DeleteBucketCors, GetBucketCors, PutBucketCors } from '../../../src/api/bucket-cors.js'
import { SpyBody, textBody } from '../../fixtures/mock-transport.js'
import { headersOf } from '../../fixtures/serialized-headers.js'
import type { OperationOutput } from '../../../src/types.js'

const EMPTY_BODY_MD5 = '1B2M2Y8AsgTpgAmY7PhCfg=='
const XML_DECLARATION = '<?xml version="1.0" encoding="UTF-8"?>'

function output(body: string, statusCode = 200): OperationOutput {
  return {
    input: { opName: 'Test', method: 'GET' },
    status: statusCode === 204 ? 'No Content' : 'OK',
    statusCode,
    headers: { 'x-oss-request-id': 'req-1' },
    body: textBody(body),
  }
}

const TWO_RULES_BODY =
  XML_DECLARATION +
  '<CORSConfiguration>' +
  '<CORSRule><AllowedOrigin>*</AllowedOrigin><AllowedMethod>PUT</AllowedMethod><AllowedMethod>GET</AllowedMethod>' +
  '<AllowedHeader>Authorization</AllowedHeader></CORSRule>' +
  '<CORSRule><AllowedOrigin>http://example.com</AllowedOrigin><AllowedOrigin>http://example.net</AllowedOrigin>' +
  '<AllowedMethod>GET</AllowedMethod><AllowedHeader>Authorization</AllowedHeader>' +
  '<ExposeHeader>x-oss-test</ExposeHeader><ExposeHeader>x-oss-test1</ExposeHeader>' +
  '<MaxAgeSeconds>100</MaxAgeSeconds></CORSRule>' +
  '<ResponseVary>false</ResponseVary></CORSConfiguration>'

describe('PutBucketCors serialize', () => {
  it('writes the rules in field order, then ResponseVary, with the cors sub-resource and body MD5', async () => {
    const command = new PutBucketCors({
      bucket: 'bucket-1',
      corsConfiguration: {
        corsRules: [
          { allowedOrigins: ['*'], allowedMethods: ['PUT', 'GET'], allowedHeaders: ['Authorization'] },
          {
            allowedOrigins: ['http://example.com', 'http://example.net'],
            allowedMethods: ['GET'],
            allowedHeaders: ['Authorization'],
            exposeHeaders: ['x-oss-test', 'x-oss-test1'],
            maxAgeSeconds: 100,
          },
        ],
        responseVary: false,
      },
    })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('PutBucketCors')
    expect(serialized.method).toBe('PUT')
    expect(serialized.bucket).toBe('bucket-1')
    expect(serialized.parameters).toEqual({ cors: '' })
    expect(serialized.body).toBe(TWO_RULES_BODY)
    expect(headersOf(serialized)['Content-Type']).toBe('application/xml')
    expect(headersOf(serialized)['Content-MD5']).toBe('Avjw2cfYO58gdcNnenKxpw==')
  })

  it('keeps an empty configuration as an empty root element', async () => {
    const command = new PutBucketCors({ bucket: 'bucket-1', corsConfiguration: {} })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(XML_DECLARATION + '<CORSConfiguration/>')
    expect(headersOf(serialized)['Content-MD5']).toBe('O4+4pfI3uJIzEFpiSwJisA==')
  })

  it('rejects a missing bucket', () => {
    const command = new PutBucketCors({ corsConfiguration: {} })
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('rejects a missing configuration', () => {
    const command = new PutBucketCors({ bucket: 'bucket-1' })
    expect(() => command.serialize(command.input)).toThrow('missing required field, corsConfiguration')
  })
})

describe('PutBucketCors deserialize', () => {
  it('reads the common fields and drains the body', async () => {
    const command = new PutBucketCors({ bucket: 'bucket-1', corsConfiguration: {} })
    const body = new SpyBody()

    const result = await command.deserialize({
      input: { opName: 'Test', method: 'PUT' },
      status: 'OK',
      statusCode: 200,
      headers: { 'x-oss-request-id': 'req-1' },
      body,
    })

    expect(result).toEqual({ status: 'OK', statusCode: 200, requestId: 'req-1', headers: { 'x-oss-request-id': 'req-1' } })
    expect(body.reads).toBe(1)
  })
})

describe('GetBucketCors serialize', () => {
  it('sends a bodyless cors sub-resource GET with the empty-body MD5', async () => {
    const command = new GetBucketCors({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('GetBucketCors')
    expect(serialized.method).toBe('GET')
    expect(serialized.parameters).toEqual({ cors: '' })
    expect(headersOf(serialized)).toEqual({ 'Content-Type': 'application/xml', 'Content-MD5': EMPTY_BODY_MD5 })
  })

  it('rejects a missing bucket', () => {
    const command = new GetBucketCors({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('GetBucketCors deserialize', () => {
  it('reads every rule field in document order', async () => {
    const command = new GetBucketCors({ bucket: 'bucket-1' })
    const result = await command.deserialize(output(TWO_RULES_BODY))

    expect(result.corsConfiguration).toEqual({
      corsRules: [
        { allowedOrigins: ['*'], allowedMethods: ['PUT', 'GET'], allowedHeaders: ['Authorization'] },
        {
          allowedOrigins: ['http://example.com', 'http://example.net'],
          allowedMethods: ['GET'],
          allowedHeaders: ['Authorization'],
          exposeHeaders: ['x-oss-test', 'x-oss-test1'],
          maxAgeSeconds: 100,
        },
      ],
      responseVary: false,
    })
  })

  it('leaves absent rule fields and ResponseVary undefined', async () => {
    const command = new GetBucketCors({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output('<CORSConfiguration><CORSRule><AllowedOrigin>*</AllowedOrigin></CORSRule></CORSConfiguration>'),
    )
    expect(result.corsConfiguration).toEqual({
      corsRules: [{ allowedOrigins: ['*'] }],
      responseVary: undefined,
    })
  })

  it('rejects a body that is not a CORSConfiguration', async () => {
    const command = new GetBucketCors({ bucket: 'bucket-1' })
    await expect(command.deserialize(output('<Error><Code>NoSuchCORSConfiguration</Code></Error>'))).rejects.toThrow(
      'expected element type <CORSConfiguration> but have <Error>',
    )
  })
})

describe('DeleteBucketCors', () => {
  it('sends a bodyless DELETE with the empty-body MD5', async () => {
    const command = new DeleteBucketCors({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('DeleteBucketCors')
    expect(serialized.method).toBe('DELETE')
    expect(serialized.parameters).toEqual({ cors: '' })
    expect(headersOf(serialized)).toEqual({ 'Content-Type': 'application/xml', 'Content-MD5': EMPTY_BODY_MD5 })
  })

  it('rejects a missing bucket', () => {
    const command = new DeleteBucketCors({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('reads the common fields of a 204 and drains the body', async () => {
    const command = new DeleteBucketCors({ bucket: 'bucket-1' })
    const body = new SpyBody()

    const result = await command.deserialize({
      input: { opName: 'Test', method: 'DELETE' },
      status: 'No Content',
      statusCode: 204,
      headers: { 'x-oss-request-id': 'req-1' },
      body,
    })

    expect(result.statusCode).toBe(204)
    expect(body.reads).toBe(1)
  })
})
