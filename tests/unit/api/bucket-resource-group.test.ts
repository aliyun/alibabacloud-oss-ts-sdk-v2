import { describe, expect, it } from 'vitest'
import {
  GetBucketResourceGroup,
  PutBucketResourceGroup,
} from '../../../src/api/bucket-resource-group.js'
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

describe('PutBucketResourceGroup serialize', () => {
  it('writes the resource group ID with the resourceGroup sub-resource and body MD5', async () => {
    const command = new PutBucketResourceGroup({
      bucket: 'bucket-1',
      bucketResourceGroupConfiguration: { resourceGroupId: 'rg-123' },
    })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('PutBucketResourceGroup')
    expect(serialized.method).toBe('PUT')
    expect(serialized.bucket).toBe('bucket-1')
    expect(serialized.parameters).toEqual({ resourceGroup: '' })
    expect(serialized.body).toBe(
      XML_DECLARATION +
        '<BucketResourceGroupConfiguration><ResourceGroupId>rg-123</ResourceGroupId>' +
        '</BucketResourceGroupConfiguration>',
    )
    expect(headersOf(serialized)['Content-Type']).toBe('application/xml')
    expect(headersOf(serialized)['Content-MD5']).toBe('NRi27dGU3OqKxobp1PuKUw==')
  })

  it('keeps the root element when the ID is absent', async () => {
    const command = new PutBucketResourceGroup({
      bucket: 'bucket-1',
      bucketResourceGroupConfiguration: {},
    })
    const serialized = await command.serialize(command.input)
    expect(serialized.body).toBe(XML_DECLARATION + '<BucketResourceGroupConfiguration/>')
    expect(headersOf(serialized)['Content-MD5']).toBe('0RfQp7rTRE/vb3LaNVnijA==')
  })

  it('rejects a missing bucket', () => {
    const command = new PutBucketResourceGroup({
      bucketResourceGroupConfiguration: { resourceGroupId: 'rg-123' },
    })
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })

  it('rejects a missing configuration', () => {
    const command = new PutBucketResourceGroup({ bucket: 'bucket-1' })
    expect(() => command.serialize(command.input)).toThrow(
      'missing required field, bucketResourceGroupConfiguration',
    )
  })
})

describe('PutBucketResourceGroup deserialize', () => {
  it('reads the common fields and drains the empty body', async () => {
    const command = new PutBucketResourceGroup({
      bucket: 'bucket-1',
      bucketResourceGroupConfiguration: { resourceGroupId: 'rg-123' },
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

describe('GetBucketResourceGroup serialize', () => {
  it('sends a bodyless resourceGroup sub-resource GET with the empty-body MD5', async () => {
    const command = new GetBucketResourceGroup({ bucket: 'bucket-1' })
    const serialized = await command.serialize(command.input)

    expect(serialized.opName).toBe('GetBucketResourceGroup')
    expect(serialized.method).toBe('GET')
    expect(serialized.parameters).toEqual({ resourceGroup: '' })
    expect(headersOf(serialized)).toEqual({
      'Content-Type': 'application/xml',
      'Content-MD5': EMPTY_BODY_MD5,
    })
  })

  it('rejects a missing bucket', () => {
    const command = new GetBucketResourceGroup({})
    expect(() => command.serialize(command.input)).toThrow('missing required field, bucket')
  })
})

describe('GetBucketResourceGroup deserialize', () => {
  it('reads the resource group ID', async () => {
    const command = new GetBucketResourceGroup({ bucket: 'bucket-1' })
    const result = await command.deserialize(
      output(
        '<BucketResourceGroupConfiguration><ResourceGroupId>rg-123</ResourceGroupId>' +
          '</BucketResourceGroupConfiguration>',
      ),
    )
    expect(result.bucketResourceGroupConfiguration).toEqual({ resourceGroupId: 'rg-123' })
    expect(result.statusCode).toBe(200)
    expect(result.requestId).toBe('req-1')
  })

  it('rejects a body that is not a BucketResourceGroupConfiguration', async () => {
    const command = new GetBucketResourceGroup({ bucket: 'bucket-1' })
    await expect(command.deserialize(output('<Error><Code>NoSuchBucket</Code></Error>'))).rejects.toThrow(
      'expected element type <BucketResourceGroupConfiguration> but have <Error>',
    )
  })
})
