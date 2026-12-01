import { describe, expect, it } from 'vitest'
import {
  AgenticBucketClient,
  BucketSpaceHelper,
  CreateAgenticBucket,
  DeleteAgenticBucket,
  GetAgenticBucket,
  ListAgenticBuckets,
  ListAgenticBucketsPaginator,
  ListBucketSpaces,
  createBucketSpaceClient,
} from '../../../src/agentic/index.js'
import { Client } from '../../../src/client.js'
import type { Config } from '../../../src/config.js'
import { StaticCredentialsProvider } from '../../../src/credentials/static.js'
import { OssError, ParamInvalidError, ParamRequiredError } from '../../../src/error/types.js'
import type { Signer, SigningContext } from '../../../src/signer/types.js'
import type { RequestMessage } from '../../../src/transport/types.js'
import { createMockTransport } from '../../fixtures/mock-transport.js'

const ACCOUNT_ID = '1234567890123456'
const AGENTIC_NAME = 'my-agentic-' + ACCOUNT_ID + '-cn-hangzhou-ab-apsr'
const SPACE_NAME = 'sandbox-' + ACCOUNT_ID + '-cn-hangzhou-bs-apsr'

function config(overrides: Partial<Config> = {}): Config {
  return {
    region: 'cn-hangzhou',
    accountId: ACCOUNT_ID,
    credentialsProvider: new StaticCredentialsProvider('ak', 'sk'),
    transport: createMockTransport(),
    ...overrides,
  }
}

/** Signs without cryptography and records the bucket the signature is computed over. */
function capturingSigner(captured: string[]): Signer {
  return {
    sign: (request: RequestMessage, context: SigningContext): Promise<void> => {
      captured.push(context.bucket ?? '')
      request.headers.set('Authorization', 'OSS test')
      return Promise.resolve()
    },
  }
}

describe('AgenticBucketClient', () => {
  it('expands the bucket into the full agentic name for the URL and the signature', async () => {
    const captured: string[] = []
    const transport = createMockTransport()
    const client = new AgenticBucketClient(config({ transport, signer: capturingSigner(captured) }))

    await client.send(new CreateAgenticBucket({ bucket: 'my-agentic' }))

    expect(transport.requests[0].method).toBe('PUT')
    expect(transport.requests[0].url).toBe('https://' + AGENTIC_NAME + '.oss-cn-hangzhou.aliyuncs.com/?agenticBucket')
    expect(captured).toEqual([AGENTIC_NAME])
  })

  // CNAME is not handled separately here: the resolved name becomes the host label as usual.
  it('addresses as virtual-hosted with useCname', async () => {
    const transport = createMockTransport()
    const client = new AgenticBucketClient(config({ transport, useCname: true }))

    await client.send(new DeleteAgenticBucket({ bucket: 'my-agentic' }))

    expect(transport.requests[0].url).toBe('https://' + AGENTIC_NAME + '.oss-cn-hangzhou.aliyuncs.com/?agenticBucket')
  })

  it('addresses the full name in the path with usePathStyle', async () => {
    const transport = createMockTransport()
    const client = new AgenticBucketClient(config({ transport, usePathStyle: true }))

    await client.send(new DeleteAgenticBucket({ bucket: 'my-agentic' }))

    expect(transport.requests[0].url).toBe('https://oss-cn-hangzhou.aliyuncs.com/' + AGENTIC_NAME + '/?agenticBucket')
  })

  it('uses the short alias label as the host while still signing the full name', async () => {
    const captured: string[] = []
    const transport = createMockTransport()
    const client = new AgenticBucketClient(config({ transport, useVirtualHostedAlias: true, signer: capturingSigner(captured) }))

    await client.send(new DeleteAgenticBucket({ bucket: 'my-agentic' }))

    expect(transport.requests[0].url).toBe('https://my-agentic-alias-ab-apsr.oss-cn-hangzhou.aliyuncs.com/?agenticBucket')
    expect(captured).toEqual([AGENTIC_NAME])
  })

  // The resolved name may exceed 63 characters; only the host label it would become is size-checked.
  it('carries a resolved name longer than a DNS label only in the signature', async () => {
    const captured: string[] = []
    const transport = createMockTransport()
    const client = new AgenticBucketClient(config({ transport, useVirtualHostedAlias: true, signer: capturingSigner(captured) }))
    const bucket = 'a'.repeat(40)

    await client.send(new DeleteAgenticBucket({ bucket }))

    expect(transport.requests[0].url).toBe(
      'https://' + 'a'.repeat(40) + '-alias-ab-apsr' + '.oss-cn-hangzhou.aliyuncs.com/?agenticBucket',
    )
    expect(captured[0]).toHaveLength(40 + 1 + ACCOUNT_ID.length + 1 + 'cn-hangzhou'.length + 1 + 'ab-apsr'.length)
    expect(captured[0].length).toBeGreaterThan(63)
  })

  it('rejects a host label that exceeds 63 characters', async () => {
    const transport = createMockTransport()
    const client = new AgenticBucketClient(config({ transport, useVirtualHostedAlias: true }))

    await expect(client.send(new GetAgenticBucket({ bucket: 'a'.repeat(60) }))).rejects.toThrow(
      /^the host label "a{60}-alias-ab-apsr" exceeds the maximum length of 63 characters$/,
    )
    expect(transport.requests).toHaveLength(0)
  })

  it('honours a custom endpoint', async () => {
    const transport = createMockTransport()
    const client = new AgenticBucketClient(config({ transport, endpoint: 'https://oss-default.abc.com' }))

    await client.send(new DeleteAgenticBucket({ bucket: 'my-agentic' }))

    expect(transport.requests[0].url).toBe('https://' + AGENTIC_NAME + '.oss-default.abc.com/?agenticBucket')
  })

  it('lists the account buckets without a bucket in the path', async () => {
    const transport = createMockTransport({ responses: [{ statusCode: 200, body: '<ListAgenticBucketsResult/>' }] })
    const client = new AgenticBucketClient(config({ transport }))

    await client.send(new ListAgenticBuckets({ continuationToken: 'tok', maxKeys: 10 }))

    expect(transport.requests[0].url).toBe(
      'https://oss-cn-hangzhou.aliyuncs.com/?agenticBucket&continuation-token=tok&max-keys=10',
    )
  })

  it('marks the client in the User-Agent and keeps the caller identifier', async () => {
    const plain = createMockTransport()
    await new AgenticBucketClient(config({ transport: plain })).send(new DeleteAgenticBucket({ bucket: 'my-agentic' }))
    expect(plain.requests[0].headers.get('User-Agent')?.endsWith('/agentic-client')).toBe(true)

    const tagged = createMockTransport()
    await new AgenticBucketClient(config({ transport: tagged, userAgent: 'sample' })).send(
      new DeleteAgenticBucket({ bucket: 'my-agentic' }),
    )
    expect(tagged.requests[0].headers.get('User-Agent')?.endsWith('/agentic-client/sample')).toBe(true)
  })

  it('reports a missing account ID on the first request', async () => {
    const transport = createMockTransport()
    const client = new AgenticBucketClient(config({ transport, accountId: undefined }))

    await expect(client.send(new GetAgenticBucket({ bucket: 'my-agentic' }))).rejects.toBeInstanceOf(ParamRequiredError)
    expect(transport.requests).toHaveLength(0)
  })

  it('reports a non-numeric account ID on the first request', async () => {
    const transport = createMockTransport()
    const client = new AgenticBucketClient(config({ transport, accountId: '1234abcd' }))

    await expect(client.send(new GetAgenticBucket({ bucket: 'my-agentic' }))).rejects.toBeInstanceOf(ParamInvalidError)
    expect(transport.requests).toHaveLength(0)
  })

  it('reports a missing region on the first request', async () => {
    const transport = createMockTransport()
    const client = new AgenticBucketClient(config({ transport, region: undefined, endpoint: 'https://oss-default.abc.com' }))

    await expect(client.send(new GetAgenticBucket({ bucket: 'my-agentic' }))).rejects.toBeInstanceOf(ParamRequiredError)
    expect(transport.requests).toHaveLength(0)
  })

  it('rejects a region that is not a valid region on the first request', async () => {
    for (const region of ['cn hangzhou', '10.0.0.1']) {
      const transport = createMockTransport()
      const client = new AgenticBucketClient(config({ transport, endpoint: 'https://oss-default.abc.com', region }))

      await expect(client.send(new GetAgenticBucket({ bucket: 'my-agentic' }))).rejects.toBeInstanceOf(ParamInvalidError)
      expect(transport.requests).toHaveLength(0)
    }
  })

  it('rejects a bucket name the standard validation would reject', async () => {
    const transport = createMockTransport()
    const client = new AgenticBucketClient(config({ transport }))

    // The short name only feeds the expanded host; the caller's name must still be valid.
    await expect(client.send(new DeleteAgenticBucket({ bucket: 'ab' }))).rejects.toBeInstanceOf(ParamInvalidError)
    expect(transport.requests).toHaveLength(0)
  })

  it('still throws an OssError for a host that DNS cannot carry', async () => {
    const transport = createMockTransport()
    const client = new AgenticBucketClient(config({ transport }))

    await expect(client.send(new GetAgenticBucket({ bucket: 'a'.repeat(40) }))).rejects.toBeInstanceOf(OssError)
    expect(transport.requests).toHaveLength(0)
  })

  // The narrow surface is the point: configuration needs `send`, `invokeOperation` and `paginate`,
  // not the object helpers of the full client.
  it('exposes only the operation methods configuration needs', () => {
    expect(Object.getOwnPropertyNames(AgenticBucketClient.prototype).sort()).toEqual([
      'constructor',
      'invokeOperation',
      'paginate',
      'send',
    ])
  })

  // A future operation can be sent without a new client, and still gets the agentic addressing.
  it('runs an operation the SDK does not model through the same addressing', async () => {
    const transport = createMockTransport({ responses: [{ statusCode: 200, body: '' }] })
    const client = new AgenticBucketClient(config({ transport }))

    const output = await client.invokeOperation({
      opName: 'FutureAgenticOperation',
      method: 'PUT',
      bucket: 'my-agentic',
      parameters: { agenticBucket: '', future: '' },
    })

    expect(transport.requests[0].url).toBe(
      'https://' + AGENTIC_NAME + '.oss-cn-hangzhou.aliyuncs.com/?agenticBucket&future',
    )
    expect(output.statusCode).toBe(200)
    expect(output.input.opName).toBe('FutureAgenticOperation')
  })

  it('walks a paginator page by page', async () => {
    const transport = createMockTransport({
      responses: [
        {
          statusCode: 200,
          body: '<ListAgenticBucketsResult><IsTruncated>true</IsTruncated><NextContinuationToken>tok-2</NextContinuationToken></ListAgenticBucketsResult>',
        },
        { statusCode: 200, body: '<ListAgenticBucketsResult><IsTruncated>false</IsTruncated></ListAgenticBucketsResult>' },
      ],
    })
    const client = new AgenticBucketClient(config({ transport }))
    const pages = []
    for await (const page of client.paginate(new ListAgenticBucketsPaginator({ maxKeys: 1 }))) pages.push(page)

    expect(pages).toHaveLength(2)
    expect(transport.requests).toHaveLength(2)
    expect(transport.requests[0].url).toContain('max-keys=1')
    expect(transport.requests[1].url).toContain('continuation-token=tok-2')
  })
})

describe('createBucketSpaceClient', () => {
  it('expands the bucket into the full bucket-space name', async () => {
    const captured: string[] = []
    const transport = createMockTransport({ responses: [{ statusCode: 200, body: '<ListBucketSpacesResult/>' }] })
    const client = createBucketSpaceClient(config({ transport, signer: capturingSigner(captured) }))

    await client.send(new ListBucketSpaces({ bucket: 'sandbox', prefix: 'sandbox-' }))

    expect(transport.requests[0].url).toBe(
      'https://' + SPACE_NAME + '.oss-cn-hangzhou.aliyuncs.com/?agenticBucket&bucketSpace&prefix=sandbox-',
    )
    expect(captured).toEqual([SPACE_NAME])
  })
})

describe('BucketSpaceHelper', () => {
  it('builds the full name a plain client can use', () => {
    expect(new BucketSpaceHelper(config()).toBucketName('sandbox')).toBe(SPACE_NAME)
  })

  // The helper only formats the name; a missing value leaves a gap rather than throwing.
  it('leaves gaps for a missing account ID and region', () => {
    const helper = new BucketSpaceHelper(config({ accountId: undefined, region: undefined }))

    expect(helper.toBucketName('sandbox')).toBe('sandbox---bs-apsr')
  })

  it('produces a name a plain client addresses as-is', async () => {
    const transport = createMockTransport({ responses: [{ statusCode: 200, body: '<ListBucketSpacesResult/>' }] })
    const client = new Client(config({ transport }))

    await client.send(new ListBucketSpaces({ bucket: new BucketSpaceHelper(config()).toBucketName('sandbox') }))

    expect(transport.requests[0].url).toBe(
      'https://' + SPACE_NAME + '.oss-cn-hangzhou.aliyuncs.com/?agenticBucket&bucketSpace',
    )
  })
})
