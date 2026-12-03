import { describe, expect, it } from 'vitest'
import { DeleteBucketTags, GetBucketTags, PutBucketTags } from '../../../src/api/bucket-tags.js'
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

const TWO_TAGS_BODY =
  XML_DECLARATION +
  '<Tagging><TagSet>' +
  '<Tag><Key>key1</Key><Value>value1</Value></Tag>' +
  '<Tag><Key>key2</Key><Value>value2</Value></Tag>' +
  '</TagSet></Tagging>'

describe('PutBucketTags serialize', () => {
  it('writes each tag as a Key/Value pair, with the tagging sub-resource and body MD5', async () => {
    const command = new PutBucketTags({
      bucket: 'bucket-1',
      tagging: {
        tagSet: {
          tags: [
            { key: 'key1', value: 'value1' },
            { key: 'key2', value: 'value2' },
          ],
        },
      },
    })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('PutBucketTags')
    expect(serialized.method).toBe('PUT')
    expect(serialized.bucket).toBe('bucket-1')
    expect(serialized.parameters).toEqual({ tagging: '' })
    expect(serialized.body).toBe(TWO_TAGS_BODY)
    expect(headersOf(serialized)['Content-Type']).toBe('application/xml')
    expect(headersOf(serialized)['Content-MD5']).toBe('NdGVo0vrPOY1ifnUUuo51A==')
  })

  it('keeps an empty tag set as an empty TagSet element', async () => {
    const command = new PutBucketTags({ bucket: 'bucket-1', tagging: {} })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(XML_DECLARATION + '<Tagging><TagSet/></Tagging>')
    expect(headersOf(serialized)['Content-MD5']).toBe('9t2p0Gx2Nr+QkTf+feD7eg==')
  })

  it('rejects a missing bucket', () => {
    const command = new PutBucketTags({ tagging: {} })
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('rejects a missing tagging configuration', () => {
    const command = new PutBucketTags({ bucket: 'bucket-1' })
    expect(() => command.serialize(command.input)).toThrow('missing required field, tagging')
  })
})

describe('PutBucketTags deserialize', () => {
  it('reads the common fields and drains the body', async () => {
    const command = new PutBucketTags({ bucket: 'bucket-1', tagging: {} })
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

describe('GetBucketTags serialize', () => {
  it('sends a bodyless tagging sub-resource GET with the empty-body MD5', async () => {
    const command = new GetBucketTags({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('GetBucketTags')
    expect(serialized.method).toBe('GET')
    expect(serialized.parameters).toEqual({ tagging: '' })
    expect(headersOf(serialized)).toEqual({ 'Content-Type': 'application/xml', 'Content-MD5': EMPTY_BODY_MD5 })
  })

  it('rejects a missing bucket', () => {
    const command = new GetBucketTags({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('GetBucketTags deserialize', () => {
  it('reads every tag in document order', async () => {
    const command = new GetBucketTags({ bucket: 'bucket-1' })
    const result = await command.deserialize(output(TWO_TAGS_BODY))

    expect(result.tagging).toEqual({
      tagSet: {
        tags: [
          { key: 'key1', value: 'value1' },
          { key: 'key2', value: 'value2' },
        ],
      },
    })
  })

  it('reports an empty TagSet as no tags', async () => {
    const command = new GetBucketTags({ bucket: 'bucket-1' })
    const result = await command.deserialize(output('<Tagging><TagSet></TagSet></Tagging>'))
    expect(result.tagging).toEqual({ tagSet: { tags: undefined } })
  })

  it('rejects a body that is not a Tagging', async () => {
    const command = new GetBucketTags({ bucket: 'bucket-1' })
    await expect(command.deserialize(output('<Error><Code>NoSuchBucket</Code></Error>'))).rejects.toThrow(
      'expected element type <Tagging> but have <Error>',
    )
  })
})

describe('DeleteBucketTags', () => {
  it('sends a bodyless DELETE with the empty-body MD5', async () => {
    const command = new DeleteBucketTags({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('DeleteBucketTags')
    expect(serialized.method).toBe('DELETE')
    expect(serialized.parameters).toEqual({ tagging: '' })
    expect(headersOf(serialized)).toEqual({ 'Content-Type': 'application/xml', 'Content-MD5': EMPTY_BODY_MD5 })
  })

  it('rejects a missing bucket', () => {
    const command = new DeleteBucketTags({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('reads the common fields of a 204 and drains the body', async () => {
    const command = new DeleteBucketTags({ bucket: 'bucket-1' })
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
