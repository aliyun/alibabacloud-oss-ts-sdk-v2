import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  AgenticBucketClient,
  BucketSpaceHelper,
  CreateAgenticBucket,
  DeleteAgenticBucket,
  DeleteAgenticBucketEncryption,
  DeleteAgenticBucketPolicy,
  DeleteAgenticBucketPublicAccessBlock,
  DeleteAgenticBucketStorageQuota,
  GetAgenticBucket,
  GetAgenticBucketAcl,
  GetAgenticBucketEncryption,
  GetAgenticBucketPolicy,
  GetAgenticBucketPublicAccessBlock,
  GetAgenticBucketStorageQuota,
  GetAgenticBucketVersioning,
  ListAgenticBuckets,
  ListAgenticBucketsPaginator,
  ListBucketSpaces,
  ListBucketSpacesPaginator,
  PutAgenticBucketAcl,
  PutAgenticBucketEncryption,
  PutAgenticBucketPolicy,
  PutAgenticBucketPublicAccessBlock,
  PutAgenticBucketStatus,
  PutAgenticBucketStorageQuota,
  PutAgenticBucketVersioning,
  createBucketSpaceClient,
} from '../../src/agentic/index.js'
import {
  Client,
  DeleteBucket,
  DeleteObject,
  GetBucketAcl,
  GetBucketInfo,
  GetObject,
  ListObjectsV2,
  OperationError,
  ParamInvalidError,
  ParamRequiredError,
  PutBucket,
  PutBucketAcl,
  PutObject,
  ServiceError,
} from '../../src/index.js'
import type { Config } from '../../src/index.js'
import {
  failure,
  liveAccountId,
  liveAgentic,
  liveConfig,
  liveRegion,
  uniqueKey,
} from './fixtures/live.js'

// The "ab" marker is what the reaper filters on. Prefix plus the random part stays within 23
// characters, so the resolved name {bucket}-{accountId}-{region}-ab-apsr keeps the DNS host label
// under 63 with the longest region names.
const BUCKET_PREFIX = 'oss-sdk-test-ts-ab'
const AGENTIC_SUFFIX = 'ab-apsr'
const SPACE_SUFFIX = 'bs-apsr'

function randomName(): string {
  let suffix = ''
  for (let i = 0; i < 5; i += 1) {
    suffix += String.fromCharCode(97 + Math.floor(Math.random() * 26))
  }
  return BUCKET_PREFIX + suffix
}

function fullName(short: string, suffix: string): string {
  return short + '-' + liveAccountId + '-' + liveRegion + '-' + suffix
}

function shortName(name: string, suffix: string): string {
  const tail = '-' + liveAccountId + '-' + liveRegion + '-' + suffix
  return name.endsWith(tail) ? name.slice(0, name.length - tail.length) : name
}

function agenticClient(overrides: Partial<Config> = {}): AgenticBucketClient {
  return new AgenticBucketClient({ ...liveConfig(), ...overrides })
}

function bucketSpaceClient(overrides: Partial<Config> = {}): Client {
  return createBucketSpaceClient({ ...liveConfig(), ...overrides })
}

function invalidAgenticClient(): AgenticBucketClient {
  return new AgenticBucketClient(liveConfig({ id: 'invalid-ak', secret: 'invalid-sk' }))
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** Reads until `accept` holds or the attempts run out, returning the last read either way. */
async function eventually<T>(read: () => Promise<T>, accept: (value: T) => boolean, attempts = 5): Promise<T> {
  let last = await read()
  for (let attempt = 1; attempt < attempts && !accept(last); attempt += 1) {
    await sleep(2000)
    last = await read()
  }
  return last
}

/** Digs the service error out of an operation failure, or rethrows one that is not. */
function serviceError(err: unknown): ServiceError {
  if (err instanceof ServiceError) return err
  if (err instanceof OperationError) {
    const found = err.contains((candidate) => candidate instanceof ServiceError)
    if (found instanceof ServiceError) return found
  }
  throw err
}

/** Empties and deletes every bucket space of an agentic bucket. Best effort: errors are swallowed. */
async function reapBucketSpaces(agentic: AgenticBucketClient, bucket: string): Promise<void> {
  const spaces = bucketSpaceClient()
  for await (const page of agentic.paginate(new ListBucketSpacesPaginator({ bucket }))) {
    for (const space of page.bucketSpaces ?? []) {
      if (space.name === undefined) continue
      const short = shortName(space.name, SPACE_SUFFIX)
      try {
        let continuationToken: string | undefined
        do {
          const objects = await spaces.send(new ListObjectsV2({ bucket: short, continuationToken }))
          for (const entry of objects.contents ?? []) {
            if (entry.key !== undefined) await spaces.send(new DeleteObject({ bucket: short, key: entry.key }))
          }
          continuationToken = objects.isTruncated === true ? objects.nextContinuationToken : undefined
        } while (continuationToken !== undefined)
        await spaces.send(new DeleteBucket({ bucket: short }))
      } catch {
        // An undeletable space must not stop the parent from being reclaimed.
      }
    }
  }
}

/**
 * Deletes leftover agentic buckets from previous runs that carry our prefix and are already
 * Disabled: an Enabled one may belong to a concurrent run. Best effort: all errors are swallowed.
 */
async function reapDisabledAgenticBuckets(): Promise<void> {
  const agentic = agenticClient()
  try {
    for await (const page of agentic.paginate(new ListAgenticBucketsPaginator({}))) {
      for (const summary of page.agenticBuckets ?? []) {
        const name = summary.name
        if (name === undefined || !name.startsWith(BUCKET_PREFIX)) continue
        const short = shortName(name, AGENTIC_SUFFIX)
        try {
          // The list summary has no status, so fetch it; only reclaim Disabled.
          const info = await agentic.send(new GetAgenticBucket({ bucket: short }))
          if (info.agenticBucketInfo?.status !== 'Disabled') continue
          await reapBucketSpaces(agentic, short)
          await agentic.send(new DeleteAgenticBucket({ bucket: short }))
        } catch {
          // Best effort: it may still be shutting down.
        }
      }
    }
  } catch {
    // Best effort: listing may fail before the feature is available on the account.
  }
}

/** The shared teardown: disable this run's bucket, then reclaim buckets left disabled by earlier runs. */
async function disableAndReap(bucket: string): Promise<void> {
  try {
    await agenticClient().send(
      new PutAgenticBucketStatus({
        bucket,
        agenticBucketStatus: { status: 'Disabled' },
      }),
    )
  } catch {
    // Best effort: a bucket that is already gone needs no disabling.
  }
  await reapDisabledAgenticBuckets()
}

describe.skipIf(!liveAgentic)('agentic bucket against the live service', () => {
  const agentic = agenticClient()
  const spaces = bucketSpaceClient()
  const bucket = randomName()
  let created = false

  beforeAll(async () => {
    // A deletion right after disabling may have been refused as not ready, so an earlier run can
    // leave one Disabled bucket behind; reclaim it before asking for quota.
    await reapDisabledAgenticBuckets()
    const result = await agentic.send(
      new CreateAgenticBucket({
        bucket,
        createAgenticBucketConfiguration: { storageClass: 'Standard', dataRedundancyType: 'LRS' },
      }),
    )
    expect(result.statusCode).toBe(200)
    created = true
  })

  afterAll(async () => {
    if (!created) return
    await disableAndReap(bucket)
  })

  it('reads the created bucket back', async () => {
    const result = await agentic.send(new GetAgenticBucket({ bucket }))
    expect(result.statusCode).toBe(200)
    expect(result.agenticBucketInfo?.name).toContain(bucket)
  })

  it('appears in the account listing once the write settles', async () => {
    // A newly created bucket may take a while to appear; poll as the Go SDK suite does.
    let found = false
    for (let attempt = 0; attempt < 6 && !found; attempt += 1) {
      if (attempt > 0) await sleep(10_000)
      for await (const page of agentic.paginate(new ListAgenticBucketsPaginator({}))) {
        if ((page.agenticBuckets ?? []).some((entry) => entry.name?.includes(bucket) === true)) {
          found = true
          break
        }
      }
    }
    expect(found).toBe(true)
  }, 150_000)

  it('accepts an Enabled status update', async () => {
    const result = await agentic.send(
      new PutAgenticBucketStatus({
        bucket,
        agenticBucketStatus: { status: 'Enabled' },
      }),
    )
    expect(result.statusCode).toBe(200)
  })

  it('round-trips the ACL', async () => {
    const putResult = await agentic.send(new PutAgenticBucketAcl({ bucket, acl: 'private' }))
    expect(putResult.statusCode).toBe(200)

    const getResult = await eventually(
      () => agentic.send(new GetAgenticBucketAcl({ bucket })),
      (result) => result.acl === 'private',
    )
    expect(getResult.statusCode).toBe(200)
    expect(getResult.acl).toBe('private')
  })

  it('round-trips and removes the encryption rule', async () => {
    const putResult = await agentic.send(
      new PutAgenticBucketEncryption({
        bucket,
        serverSideEncryptionRule: { sseAlgorithm: 'AES256' },
      }),
    )
    expect(putResult.statusCode).toBe(200)

    const getResult = await eventually(
      () => agentic.send(new GetAgenticBucketEncryption({ bucket })),
      (result) => result.serverSideEncryptionRule?.sseAlgorithm === 'AES256',
    )
    expect(getResult.statusCode).toBe(200)
    expect(getResult.serverSideEncryptionRule?.sseAlgorithm).toBe('AES256')

    const deleteResult = await agentic.send(new DeleteAgenticBucketEncryption({ bucket }))
    expect([200, 204]).toContain(deleteResult.statusCode)
  })

  it('round-trips and removes the Block Public Access configuration', async () => {
    const putResult = await agentic.send(
      new PutAgenticBucketPublicAccessBlock({
        bucket,
        publicAccessBlockConfiguration: { blockPublicAccess: true },
      }),
    )
    expect(putResult.statusCode).toBe(200)

    const getResult = await eventually(
      () => agentic.send(new GetAgenticBucketPublicAccessBlock({ bucket })),
      (result) => result.publicAccessBlockConfiguration?.blockPublicAccess === true,
    )
    expect(getResult.statusCode).toBe(200)
    expect(getResult.publicAccessBlockConfiguration?.blockPublicAccess).toBe(true)

    const deleteResult = await agentic.send(new DeleteAgenticBucketPublicAccessBlock({ bucket }))
    expect([200, 204]).toContain(deleteResult.statusCode)
  })

  it('round-trips and removes the bucket policy', async () => {
    // Block Public Access blocks a public policy, so clear it first.
    const unblock = await agentic.send(
      new PutAgenticBucketPublicAccessBlock({
        bucket,
        publicAccessBlockConfiguration: { blockPublicAccess: false },
      }),
    )
    expect(unblock.statusCode).toBe(200)

    const policy = JSON.stringify({
      Version: '1',
      Statement: [
        {
          Effect: 'Allow',
          Action: ['oss:GetObject'],
          Principal: ['*'],
          Resource: ['acs:oss:*:' + liveAccountId + ':*'],
        },
      ],
    })

    const putResult = await agentic.send(new PutAgenticBucketPolicy({ bucket, body: policy }))
    expect(putResult.statusCode).toBe(200)

    const getResult = await eventually(
      () => agentic.send(new GetAgenticBucketPolicy({ bucket })),
      (result) => result.policy.includes('oss:GetObject'),
    )
    expect(getResult.statusCode).toBe(200)
    expect(getResult.policy).toContain('oss:GetObject')

    const deleteResult = await agentic.send(new DeleteAgenticBucketPolicy({ bucket }))
    expect([200, 204]).toContain(deleteResult.statusCode)
  })

  it('round-trips and removes the default storage quota', async () => {
    const quota = 10 * 1024 * 1024 * 1024
    const putResult = await agentic.send(
      new PutAgenticBucketStorageQuota({
        bucket,
        quotaConfiguration: { storageQuota: quota, mode: 'Strict' },
      }),
    )
    expect(putResult.statusCode).toBe(200)

    const getResult = await eventually(
      () => agentic.send(new GetAgenticBucketStorageQuota({ bucket })),
      (result) => result.quotaConfiguration?.storageQuota === quota,
    )
    expect(getResult.statusCode).toBe(200)
    expect(getResult.quotaConfiguration?.storageQuota).toBe(quota)
    expect(getResult.quotaConfiguration?.mode).toBe('Strict')

    const deleteResult = await agentic.send(new DeleteAgenticBucketStorageQuota({ bucket }))
    expect([200, 204]).toContain(deleteResult.statusCode)
  })

  // Runs before versioning is enabled on the parent, so the space inherits no versioning and its
  // single object can be deleted outright.
  it('creates a bucket space and drives it through the bucket space client', async () => {
    const space = randomName()
    const parent = fullName(bucket, AGENTIC_SUFFIX)

    // The parent must be given by full name; the space is expanded by its own client.
    const putBucketResult = await spaces.send(new PutBucket({ bucket: space, agenticBucket: parent }))
    expect(putBucketResult.statusCode).toBe(200)

    try {
      const listResult = await agentic.send(new ListBucketSpaces({ bucket }))
      expect(listResult.statusCode).toBe(200)
      expect((listResult.bucketSpaces ?? []).map((entry) => entry.name)).toContain(fullName(space, SPACE_SUFFIX))

      let pages = 0
      for await (const page of agentic.paginate(new ListBucketSpacesPaginator({ bucket }))) {
        expect(page.statusCode).toBe(200)
        pages += 1
      }
      expect(pages).toBeGreaterThanOrEqual(1)

      const putAclResult = await spaces.send(new PutBucketAcl({ bucket: space, acl: 'private' }))
      expect(putAclResult.statusCode).toBe(200)
      const getAclResult = await spaces.send(new GetBucketAcl({ bucket: space }))
      expect(getAclResult.statusCode).toBe(200)
      expect(getAclResult.accessControlPolicy?.accessControlList?.grant).toBe('private')

      const key = uniqueKey('agentic-space')
      const putObjectResult = await spaces.send(new PutObject({ bucket: space, key, body: 'hello bucket space' }))
      expect(putObjectResult.statusCode).toBe(200)
      const getObjectResult = await spaces.send(new GetObject({ bucket: space, key }))
      expect(getObjectResult.statusCode).toBe(200)
      expect(await getObjectResult.body?.text()).toBe('hello bucket space')

      const deleteObjectResult = await spaces.send(new DeleteObject({ bucket: space, key }))
      expect([200, 204]).toContain(deleteObjectResult.statusCode)

      // The same space through a plain client using a helper-built full name.
      const helper = new BucketSpaceHelper(liveConfig())
      expect(helper.toBucketName(space)).toBe(fullName(space, SPACE_SUFFIX))

      const plain = new Client(liveConfig())
      const infoResult = await plain.send(new GetBucketInfo({ bucket: helper.toBucketName(space) }))
      expect(infoResult.statusCode).toBe(200)
      expect(infoResult.bucketInfo).toBeDefined()
    } finally {
      try {
        await spaces.send(new DeleteBucket({ bucket: space }))
      } catch {
        // The reaper empties and deletes whatever is left before it removes the parent.
      }
    }
  })

  it('round-trips the versioning state', async () => {
    const putResult = await agentic.send(
      new PutAgenticBucketVersioning({
        bucket,
        versioningConfiguration: { status: 'Enabled' },
      }),
    )
    expect(putResult.statusCode).toBe(200)

    const getResult = await eventually(
      () => agentic.send(new GetAgenticBucketVersioning({ bucket })),
      (result) => result.versioningConfiguration?.status === 'Enabled',
    )
    expect(getResult.statusCode).toBe(200)
    expect(getResult.versioningConfiguration?.status).toBe('Enabled')
  })

  // Last: disabling the bucket breaks the attribute calls above. Deletion immediately after
  // disabling may still be refused as not ready; the teardown reaps such a bucket.
  it('disables the bucket and deletes it once ready', async () => {
    const disableResult = await agentic.send(
      new PutAgenticBucketStatus({
        bucket,
        agenticBucketStatus: { status: 'Disabled' },
      }),
    )
    expect(disableResult.statusCode).toBe(200)

    try {
      const deleteResult = await agentic.send(new DeleteAgenticBucket({ bucket }))
      expect([200, 204]).toContain(deleteResult.statusCode)
      created = false
    } catch (err) {
      const service = serviceError(err)
      expect(service.statusCode === 409 || service.code === 'AgenticBucketNotReady').toBe(true)
    }
  })
})

describe.skipIf(!liveAgentic)('agentic invalid input', () => {
  const agentic = agenticClient()
  const bucket = 'agentic-invalid-input'

  it('rejects a missing bucket before sending', async () => {
    const err = await failure(agentic.send(new CreateAgenticBucket({})), ParamRequiredError)
    expect(err.field).toBe('bucket')
  })

  it('rejects a missing status body', async () => {
    const err = await failure(agentic.send(new PutAgenticBucketStatus({ bucket })), ParamRequiredError)
    expect(err.field).toBe('agenticBucketStatus')
  })

  it('rejects a missing ACL', async () => {
    const err = await failure(agentic.send(new PutAgenticBucketAcl({ bucket })), ParamRequiredError)
    expect(err.field).toBe('acl')
  })

  it('rejects a missing encryption rule', async () => {
    const err = await failure(agentic.send(new PutAgenticBucketEncryption({ bucket })), ParamRequiredError)
    expect(err.field).toBe('serverSideEncryptionRule')
  })

  it('rejects a missing versioning configuration', async () => {
    const err = await failure(agentic.send(new PutAgenticBucketVersioning({ bucket })), ParamRequiredError)
    expect(err.field).toBe('versioningConfiguration')
  })

  it('rejects a missing Block Public Access configuration', async () => {
    const err = await failure(
      agentic.send(new PutAgenticBucketPublicAccessBlock({ bucket })),
      ParamRequiredError,
    )
    expect(err.field).toBe('publicAccessBlockConfiguration')
  })

  it('rejects a missing policy body', async () => {
    const err = await failure(agentic.send(new PutAgenticBucketPolicy({ bucket })), ParamRequiredError)
    expect(err.field).toBe('body')
  })

  it('rejects a missing quota configuration', async () => {
    const err = await failure(agentic.send(new PutAgenticBucketStorageQuota({ bucket })), ParamRequiredError)
    expect(err.field).toBe('quotaConfiguration')
  })

  it('reports a missing account id on the first request', async () => {
    const client = agenticClient({ accountId: undefined })
    const err = await failure(client.send(new GetAgenticBucket({ bucket })), ParamRequiredError)
    expect(err.field).toBe('Config.accountId')
  })

  it('reports a malformed account id on the first request', async () => {
    const client = agenticClient({ accountId: 'not-digits' })
    const err = await failure(client.send(new GetAgenticBucket({ bucket })), ParamInvalidError)
    expect(err.field).toBe('Config.accountId')
  })

  it('reports a missing region on the first request', async () => {
    const client = agenticClient({ region: undefined })
    const err = await failure(client.send(new GetAgenticBucket({ bucket })), ParamRequiredError)
    expect(err.field).toBe('Config.region')
  })

  it('reports a malformed region on the first request', async () => {
    const client = agenticClient({ region: 'cn_hangzhou' })
    const err = await failure(client.send(new GetAgenticBucket({ bucket })), ParamInvalidError)
    expect(err.field).toBe('Config.region')
  })
})

describe.skipIf(!liveAgentic)('agentic bucket service errors', () => {
  it('reports a missing bucket to a read', async () => {
    const err = await failure(agenticClient().send(new GetAgenticBucket({ bucket: randomName() })), ServiceError)
    expect(err.statusCode).toBe(404)
    expect(err.requestId.length).toBeGreaterThan(0)
  })

  it('reports a missing bucket to a bucket space listing', async () => {
    const err = await failure(agenticClient().send(new ListBucketSpaces({ bucket: randomName() })), ServiceError)
    expect(err.statusCode).toBe(404)
    expect(err.requestId.length).toBeGreaterThan(0)
  })

  it('reports a missing bucket to the attribute reads', async () => {
    const client = agenticClient()
    const bucket = randomName()
    // Built one at a time: a promise created before its turn would reject unobserved.
    const reads = [
      () => client.send(new GetAgenticBucketAcl({ bucket })),
      () => client.send(new GetAgenticBucketEncryption({ bucket })),
      () => client.send(new GetAgenticBucketPublicAccessBlock({ bucket })),
      () => client.send(new GetAgenticBucketVersioning({ bucket })),
      () => client.send(new GetAgenticBucketStorageQuota({ bucket })),
    ]
    for (const read of reads) {
      const err = await failure(read(), ServiceError)
      expect(err.statusCode).toBe(404)
    }
  })

  it('rejects a create with an invalid key pair', async () => {
    const client = invalidAgenticClient()
    const err = await failure(client.send(new CreateAgenticBucket({ bucket: randomName() })), ServiceError)
    expect(err.statusCode).toBe(403)
    expect(err.requestId.length).toBeGreaterThan(0)
  })

  it('reports a missing bucket to a read with an invalid key pair', async () => {
    const client = invalidAgenticClient()
    const err = await failure(client.send(new GetAgenticBucket({ bucket: randomName() })), ServiceError)
    expect(err.statusCode).toBe(404)
  })

  it('rejects a listing with an invalid key pair', async () => {
    const client = invalidAgenticClient()
    const err = await failure(client.send(new ListAgenticBuckets({})), ServiceError)
    expect(err.statusCode).toBe(403)
    expect(err.requestId.length).toBeGreaterThan(0)
  })

  it('reports a missing bucket to a quota read with an invalid key pair', async () => {
    const client = invalidAgenticClient()
    const err = await failure(client.send(new GetAgenticBucketStorageQuota({ bucket: randomName() })), ServiceError)
    expect(err.statusCode).toBe(404)
  })
})
