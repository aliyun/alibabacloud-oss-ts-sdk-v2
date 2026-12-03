import { describe, expect, it } from 'vitest'
import {
  DeleteBucketPublicAccessBlock,
  GetBucketPublicAccessBlock,
  PutBucketPublicAccessBlock,
} from '../../../src/api/bucket-public-access-block.js'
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

describe('PutBucketPublicAccessBlock serialize', () => {
  it('builds the configuration body, the publicAccessBlock sub-resource and the body MD5', async () => {
    const command = new PutBucketPublicAccessBlock({
      bucket: 'bucket-1',
      publicAccessBlockConfiguration: { blockPublicAccess: true },
    })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('PutBucketPublicAccessBlock')
    expect(serialized.method).toBe('PUT')
    expect(serialized.bucket).toBe('bucket-1')
    expect(serialized.parameters).toEqual({ publicAccessBlock: '' })
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<PublicAccessBlockConfiguration><BlockPublicAccess>true</BlockPublicAccess></PublicAccessBlockConfiguration>',
    )
    expect(headersOf(serialized)['Content-Type']).toBe('application/xml')
    expect(headersOf(serialized)['Content-MD5']).toBe('PguflLU4R+n+7DaE+VFk+w==')
  })

  it('writes false when Block Public Access is disabled', async () => {
    const command = new PutBucketPublicAccessBlock({
      bucket: 'bucket-1',
      publicAccessBlockConfiguration: { blockPublicAccess: false },
    })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<PublicAccessBlockConfiguration><BlockPublicAccess>false</BlockPublicAccess></PublicAccessBlockConfiguration>',
    )
    expect(headersOf(serialized)['Content-MD5']).toBe('ANI30+FMSyfpC+Z2Ujq7Cg==')
  })

  it('keeps an empty configuration as an empty root element', async () => {
    const command = new PutBucketPublicAccessBlock({ bucket: 'bucket-1', publicAccessBlockConfiguration: {} })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(XML_DECLARATION + '<PublicAccessBlockConfiguration/>')
    expect(headersOf(serialized)['Content-MD5']).toBe('891HysJixwDrgkCQjVXzkA==')
  })

  it('rejects a missing bucket', () => {
    const command = new PutBucketPublicAccessBlock({ publicAccessBlockConfiguration: { blockPublicAccess: true } })
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('rejects a missing configuration', () => {
    const command = new PutBucketPublicAccessBlock({ bucket: 'bucket-1' })
    expect(() => command.serialize(command.input)).toThrow(
      'missing required field, publicAccessBlockConfiguration',
    )
  })
})

describe('PutBucketPublicAccessBlock deserialize', () => {
  it('reads the common fields and drains the body', async () => {
    const command = new PutBucketPublicAccessBlock({
      bucket: 'bucket-1',
      publicAccessBlockConfiguration: { blockPublicAccess: true },
    })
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

describe('GetBucketPublicAccessBlock serialize', () => {
  it('sends a bodyless publicAccessBlock sub-resource GET with the empty-body MD5', async () => {
    const command = new GetBucketPublicAccessBlock({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('GetBucketPublicAccessBlock')
    expect(serialized.method).toBe('GET')
    expect(serialized.parameters).toEqual({ publicAccessBlock: '' })
    expect(headersOf(serialized)).toEqual({ 'Content-Type': 'application/xml', 'Content-MD5': EMPTY_BODY_MD5 })
  })

  it('rejects a missing bucket', () => {
    const command = new GetBucketPublicAccessBlock({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('GetBucketPublicAccessBlock deserialize', () => {
  it.each([
    ['true', true],
    ['false', false],
  ])('reads BlockPublicAccess %s as %s', async (text, expected) => {
    const command = new GetBucketPublicAccessBlock({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output(
        '<PublicAccessBlockConfiguration><BlockPublicAccess>' +
          text +
          '</BlockPublicAccess></PublicAccessBlockConfiguration>',
      ),
    )
    expect(result.publicAccessBlockConfiguration).toEqual({ blockPublicAccess: expected })
  })

  it('leaves blockPublicAccess undefined when the element is absent', async () => {
    const command = new GetBucketPublicAccessBlock({ bucket: 'bucket-1' })
    const result = await command.deserialize(output('<PublicAccessBlockConfiguration/>'))
    expect(result.publicAccessBlockConfiguration).toEqual({ blockPublicAccess: undefined })
  })

  it('rejects a body that is not a PublicAccessBlockConfiguration', async () => {
    const command = new GetBucketPublicAccessBlock({ bucket: 'bucket-1' })
    await expect(command.deserialize(output('<Error><Code>AccessDenied</Code></Error>'))).rejects.toThrow(
      'expected element type <PublicAccessBlockConfiguration> but have <Error>',
    )
  })
})

describe('DeleteBucketPublicAccessBlock', () => {
  it('sends a bodyless DELETE with the empty-body MD5', async () => {
    const command = new DeleteBucketPublicAccessBlock({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('DeleteBucketPublicAccessBlock')
    expect(serialized.method).toBe('DELETE')
    expect(serialized.parameters).toEqual({ publicAccessBlock: '' })
    expect(headersOf(serialized)).toEqual({ 'Content-Type': 'application/xml', 'Content-MD5': EMPTY_BODY_MD5 })
  })

  it('rejects a missing bucket', () => {
    const command = new DeleteBucketPublicAccessBlock({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('reads the common fields of a 204 and drains the body', async () => {
    const command = new DeleteBucketPublicAccessBlock({ bucket: 'bucket-1' })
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
