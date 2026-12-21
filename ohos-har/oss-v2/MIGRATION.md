# Migration Guide

[简体中文](MIGRATION-CN.md)

This guide describes how to upgrade the OSS SDK for HarmonyOS (ArkTS) from V1 (`@aliyun/oss`) to V2
(`@alicloud/oss-v2`). It covers V1 `1.0.0-beta.1` and `2.0.0-beta.1`, the versions published on ohpm,
against V2 `0.1.0`.

For the JavaScript/TypeScript side of the same upgrade, from `ali-oss` to
`@alicloud/oss-v2` on npm, see [the repository migration guide](../../MIGRATION.md).

## Major breaking changes

- The package name changes from `@aliyun/oss` to `@alicloud/oss-v2`.
- V1 has a default export, `import Client from '@aliyun/oss'`. V2 exports everything by name.
- Credentials move from inline `accessKeyId` / `accessKeySecret` fields to a `CredentialsProvider`.
- `region` changes format: V1 takes `oss-cn-hangzhou` and normalizes it, V2 takes the bare region id
  `cn-hangzhou` and does not normalize it.
- Operations are command classes (`PutObject`, `GetObject`, ...) sent through `client.send()`, not
  client methods that take a request object.
- Results are flat typed objects. V1's `{ origRes, data }` wrapper is gone.
- Errors change class: V1 throws `RequestError`; V2 throws `OperationError` with a `ServiceError` in
  its `cause` chain. V2 also exports a class named `RequestError`, and it means something else.
- Request bodies move from `data` to `body`, and `writeStream` moves to `sinkFactory`.
- Listing moves to paginator classes driven by `client.paginate()`.
- `signatureUrl()` moves to `client.presign()`, which returns a structured result instead of a string.
- The V1 enums (`EStorageClass`, `EBucketAcl`, ...) are gone; V2 takes the string values directly.
- The `rcp.Session` you had to close by hand is gone: V2 runs on `@ohos.net.http` and owns its
  transport lifecycle.

## Install

Both packages target device API version 12 or above.

```bash
ohpm uninstall @aliyun/oss
ohpm install @alicloud/oss-v2
```

In `oh-package.json5`:

```json5
// v1
"dependencies": {
  "@aliyun/oss": "2.0.0-beta.1"
}

// v2
"dependencies": {
  "@alicloud/oss-v2": "^0.1.0"
}
```

V1 pulls in `@ohos/xml_js`, `mime` and `@types/mime`. The V2 har declares no dependencies.

If you install the har from a source build rather than from ohpm, see
[README](README.md) for the `npm run build:har` and `ohpm install --no-save` steps.

## Package and import paths

| V1 | V2 |
|:---|:---|
| `import Client, { RequestError, FilePath } from '@aliyun/oss'` | `import { Client, OperationError, ServiceError, fileBody } from '@alicloud/oss-v2'` |

V2 has no default export. Import the operations you use by name, which is also what keeps the bundle
small: every command is a side-effect-free export, so unused operations drop out.

Types come from the same package, and ArkTS wants them on their own line:

```ts
import { Client, GetObject } from '@alicloud/oss-v2'
import type { OperationOptions, PresignResult } from '@alicloud/oss-v2'
```

## Configuration

V1 configures the client and the transport in the same object; V2 keeps the same field names for the
concepts it shares and renames the rest.

| V1 | V2 | Notes |
|:---|:---|:------|
| `accessKeyId` / `accessKeySecret` / `securityToken` | `credentialsProvider` | Always a provider |
| `refreshCredentials` | `RefreshCredentialsProvider` | Wraps another provider |
| `refreshCredentialsInterval` | constructor argument of `RefreshCredentialsProvider` | |
| `region`, default `'oss-cn-hangzhou'` | `region`, no default | V2 wants `cn-hangzhou`; V1 accepted both forms and normalized |
| `endpoint` | `endpoint` | Derived from `region` when unset in both |
| `internal` | `useInternalEndpoint` | Renamed |
| `cname` | `useCname` | Renamed |
| `sldEnable` | `usePathStyle` | Same idea, renamed |
| `secure` | `disableSsl` | Inverted: V1 `secure: false` equals V2 `disableSsl: true` |
| `signVersion: ESignVersion.V4` | `signerVersion: 'v4'` | Both default to v4; V2 also accepts `'v1'` |
| `customSign` | `signer` | Provide a `Signer` |
| `additionalHeaders` (per request) | `additionalHeaders` (per client) | V2 sets it on `Config` |
| `timeout` (default 60000 ms) | `connectTimeoutMs` (5000) / `readWriteTimeoutMs` (20000) | Split into connect and read/write |
| `retryMax` (default 0) | `retryMaxAttempts` (default 3) | V2 retries by default |
| `requestErrorShouldRetry` | `retryer` with `errorRetryables` | See [Retry](#retry-and-clock-skew) |
| `proxy: rcp.ProxyConfiguration` | `proxyHost` | V2 takes a URL string; on Harmony an unauthenticated HTTP proxy |
| `isRequestPay` | `requestPayer` on each request | Moved from client to request |
| `disabledMD5` | `contentMd5` on each request | V2 adds Content-MD5 for control-plane APIs only |
| `userAgent` | `userAgent` | Same |
| -- | `useDualStackEndpoint` / `useAccelerateEndpoint` | New endpoint choices |
| -- | `disableAutoDetectMimeType` | V2 detects Content-Type from the key |
| -- | `logger` | V2 logging hook |
| -- | `transport` | Replaces `customRequestFunction` |
| `session` / `maxSockets` | -- | V2 has no `rcp.Session` |
| `headerEncoding` | -- | V2 always sends UTF-8 |
| `useFetch` | -- | V2 selects the platform transport |

```ts
// v1
const client = new Client({
  accessKeyId: 'ak',
  accessKeySecret: 'sk',
  securityToken: 'token',
  region: 'oss-cn-hangzhou',
  timeout: 60000,
  retryMax: 3,
  secure: true,
});
```

```ts
// v2
import { Client, StaticCredentialsProvider } from '@alicloud/oss-v2'

const client = new Client({
  region: 'cn-hangzhou',
  credentialsProvider: new StaticCredentialsProvider('ak', 'sk', 'token'),
  connectTimeoutMs: 5000,
  readWriteTimeoutMs: 20000,
  retryMaxAttempts: 3,
})
```

## Call API operations

Every V1 client method becomes a command class with the same PascalCase name, constructed with the
request and passed to `client.send()`.

```ts
// v1
const res = await client.putObject({
  bucket: 'examplebucket',
  key: 'exampleobject.txt',
  data: 'hello world',
});
console.log(res.origRes.status);
```

```ts
// v2
import { PutObject } from '@alicloud/oss-v2'

const result = await client.send(
  new PutObject({ bucket: 'examplebucket', key: 'exampleobject.txt', body: 'hello world' }),
)
console.log(result.statusCode, result.etag)
```

V1 also carried listing aliases. V2 keeps one command per API:

| V1 method | V2 command | Notes |
|:---|:---|:------|
| `getBucket()` / `listObjects()` | `ListObjects` | Unified |
| `getBucketV2()` / `listObjectsV2()` | `ListObjectsV2` | Unified |
| `getBucketVersions()` / `listObjectVersions()` | `ListObjectVersions` | Unified |
| `signatureUrl()` | `client.presign()` | Different result, see below |
| `calculatePostObjectSignature()` | -- | Not in V2 |

## Request field names

The command inputs keep V1's camelCase field names for most parameters. These are the ones that move:

| V1 field | V2 field | Applies to |
|:---|:---|:------|
| `data` | `body` | `PutObject`, `AppendObject`, `UploadPart`, `InitiateMultipartUpload` |
| `useStream` | -- | Drop it; replayability follows from the body type |
| `writeStream` | `sinkFactory` | `GetObject` |
| `contentMD5` | `contentMd5` | Upload requests |
| `objectAcl` | `acl` | `PutObject`, `AppendObject`, `CopyObject` |
| `meta` | `metadata` | Upload and copy requests |
| `tagging: Record<string, string>` | `tagging: string` | Upload and copy requests, as `TagA=A&TagB=B` |
| `createBucketConfig` | `createBucketConfiguration` | `PutBucket` |
| `copySourceBucket` / `copySourceKey` | `sourceBucket` / `sourceKey` | `CopyObject`, `UploadPartCopy` |
| `metaDataDirective` | `metadataDirective` | `CopyObject` |
| `queries` | `parameters` | Every request |
| `customConfig.timeout` | `OperationOptions.readWriteTimeoutMs` | Per call, see below |
| `customConfig.disabledMD5` | `contentMd5` | Set the value you want instead of turning detection off |

```ts
// v1
await client.appendObject({
  bucket, key, data: chunk, position: next,
  objectAcl: EObjectAcl.PRIVATE,
  meta: { owner: 'alice' },
  tagging: { region: 'cn' },
  customConfig: { timeout: 30000 },
});
```

```ts
// v2
await client.send(
  new AppendObject({
    bucket: bucket, key: key, body: chunk, position: next,
    acl: 'private',
    metadata: { owner: 'alice' },
    tagging: 'region=cn',
  }),
  { readWriteTimeoutMs: 30000 },
)
```

Per-call settings moved out of the request into `OperationOptions`, the second argument of `send`,
`invokeOperation`, and the paginators: `retryMaxAttempts`, `readWriteTimeoutMs`, and `signal`.

## Response shape

V1 returned `{ origRes, data }`: the raw response in `origRes`, and the parsed body in `data`, absent
when the operation has no body. V2 returns one flat object that carries both the HTTP fields and the
parsed fields. Both convert XML names to camelCase and coerce types, so a V1 `data.contents[i].size`
number is still a number in V2.

| | V1 | V2 |
|:---|:---|:---|
| Status | `res.origRes.status` | `result.statusCode`, plus `result.status` |
| Response headers | `res.origRes.headers` | `result.headers`, keys lowercased |
| Request id | `res.origRes.headers['x-oss-request-id']` | `result.requestId` |
| Parsed body | `res.data` | the result itself, e.g. `result.contents` |
| Object content | `res.data` as `ArrayBuffer` | `await result.body?.bytes()`, `.text()`, `.stream()` |
| Raw `rcp` fields (`cookies`, `timeInfo`, …) | `res.origRes.*` | -- |

```ts
// v1
const res = await client.listObjectsV2({ bucket, prefix: 'sample/', maxKeys: 100 });
for (const obj of res.data.contents) console.log(obj.key, obj.size);
```

```ts
// v2
import { ListObjectsV2 } from '@alicloud/oss-v2'

const result = await client.send(new ListObjectsV2({ bucket: bucket, prefix: 'sample/', maxKeys: 100 }))
for (const obj of result.contents ?? []) console.log(obj.key, obj.size)
```

## Error handling

V1 throws one class, `RequestError`, for both service failures and client-side ones, with the service
fields read directly off it. V2 splits them: `send` rejects with an `OperationError` that names the
operation, and the service detail sits on that error's `cause` chain as a `ServiceError`.

| V1 | V2 |
|:---|:---|
| `err.code` | `service.code` |
| `err.message` | `service.errorMessage` |
| `err.requestId` | `service.requestId` |
| `err.status` | `service.statusCode` |
| `err.ec` | `service.ec` |
| `err.hostId` | `service.hostId` |
| -- | `error.opName`, the operation that failed |

```ts
// v1
try {
  const res = await client.getObject({ bucket, key });
} catch (err) {
  if (err instanceof RequestError) {
    console.log('code: ', err.code);
    console.log('requestId: ', err.requestId);
  }
}
```

```ts
// v2
import { GetObject, OperationError, ServiceError } from '@alicloud/oss-v2'

try {
  const result = await client.send(new GetObject({ bucket: bucket, key: key }))
} catch (error) {
  const service: Error | undefined =
    error instanceof OperationError ? error.contains((e: Error) => e instanceof ServiceError) : undefined
  if (service instanceof ServiceError) {
    console.log('code:      ' + service.code)
    console.log('requestId: ' + service.requestId)
  } else {
    console.log('request failed: ' + String(error))
  }
}
```

Two things to watch for:

- **Do not read `service.message`.** `ServiceError.errorMessage` is the message the service returned;
  `message` is a composite that already folds in the status code, the code and the request id.
- **The name `RequestError` is reused.** V2 exports a `RequestError` too, and it is the transport-level
  failure that V1 reported as a `RequestError` without service fields. Migration code that only checks
  `err instanceof RequestError` and reads `err.code` loses the service errors: check for
  `OperationError` plus `ServiceError` instead.

V2 also has dedicated classes for the failures V1 reported generically: `ParamRequiredError`,
`ParamInvalidError`, `SerializationError`, `DeserializationError`, `CredentialsError`, `CanceledError`,
`StreamConsumedError`, `NotSupportedError`. All of them, `RequestError` included, extend `OssError`.

## Upload a file

V1 accepted a `FilePath` wrapper or an opened `fs.File` in `data`, with `useStream` for the streaming
path. V2 gives a file path to `fileBody()`, or uses the `putObjectFromFile()` helper.

```ts
// v1
import Client, { FilePath } from '@aliyun/oss';
import { fileIo as fs } from '@kit.CoreFileKit';

await client.putObject({ bucket, key, data: new FilePath('/data/.../local.txt') });

const file = await fs.open('/data/.../local.txt', fs.OpenMode.READ_ONLY);
await client.putObject({ bucket, key, data: file, useStream: true });
await fs.close(file);
```

```ts
// v2
import { fileBody, PutObject } from '@alicloud/oss-v2'

await client.send(new PutObject({ bucket: bucket, key: key, body: await fileBody('/data/.../local.txt') }))

// or skip the body entirely
await client.putObjectFromFile({ bucket: bucket, key: key }, '/data/.../local.txt')
```

`fileBody()` returns a replayable body, so a failed upload is retried. A `StreamContent` is not
replayable and is sent once. See [Platform limitations](README.md#platform-limitations): request bodies
are buffered, and a one-shot body is never retried.

## Download a file

V1 handed the SDK an `rcp` write stream in `writeStream`, and you closed it yourself. V2 either buffers
the body, or writes it through a `sinkFactory`; `getObjectToFile()` is the common case.

```ts
// v1
const writeStream = await fs.createStream('/data/.../local.txt', 'w');
try {
  await client.getObject({ bucket, key, writeStream });
} finally {
  await writeStream.close();
}
```

```ts
// v2
import { FileSinkFactory, GetObject } from '@alicloud/oss-v2'

await client.send(new GetObject({ bucket: bucket, key: key, sinkFactory: new FileSinkFactory('/data/.../local.txt') }))

// or
await client.getObjectToFile({ bucket: bucket, key: key }, '/data/.../local.txt')
```

Without a `sinkFactory` the body is buffered, and HarmonyOS caps a buffered response at 100 MiB — a
larger object needs a sink. `FileSinkFactory` also takes an `offset`, which is how a ranged download
writes part by part, or in parallel; see the `UseFileSink` sample.

## Pagination

V1 exposes no paginator: you read `isTruncated` and pass `nextContinuationToken` or `nextMarker` back in
yourself. V2 keeps that working, and adds `client.paginate()`.

```ts
// v1
let continuationToken;
do {
  const res = await client.listObjectsV2({ bucket, prefix, maxKeys: 100, continuationToken });
  for (const obj of res.data.contents) console.log(obj.key);
  continuationToken = res.data.isTruncated ? res.data.nextContinuationToken : undefined;
} while (continuationToken);
```

```ts
// v2
import { ListObjectsV2Paginator } from '@alicloud/oss-v2'

for await (const page of client.paginate(new ListObjectsV2Paginator({ bucket: bucket, prefix: prefix, maxKeys: 100 }))) {
  for (const obj of page.contents ?? []) console.log(obj.key)
}
```

Available paginators: `ListObjectsV2Paginator`, `ListObjectsPaginator`, `ListObjectVersionsPaginator`,
`ListMultipartUploadsPaginator`, `ListPartsPaginator`, `ListBucketsPaginator`.

## Pre-signed URLs

V1's `signatureUrl()` takes a plain request and resolves to a URL string, with `expires` as seconds
under `ESignVersion.V4` and a `Date` under V1. V2 signs a command and describes the result.

```ts
// v1
const url = await client.signatureUrl({ bucket, key, expires: 600 });
```

```ts
// v2
const result = await client.presign(new GetObject({ bucket: bucket, key: key }), { expiresInSeconds: 600 })
console.log(result.method, result.url, result.expiration, JSON.stringify(result.signedHeaders))
```

Carry `signedHeaders` over to the caller: whoever uses the URL has to send those headers unchanged.
`presign()` covers the presignable commands, which is marked in the API docs for each one.

V1's `calculatePostObjectSignature()` has no V2 equivalent. Form POST uploads need the policy and its
signature built in your own code, or served from your backend.

## Credentials

V1 keeps the credentials on the client and refreshes them through `refreshCredentials`. V2 asks a
provider on every request.

| V1 | V2 |
|:---|:---|
| `accessKeyId` / `accessKeySecret` | `StaticCredentialsProvider` |
| `accessKeyId` / `accessKeySecret` / `securityToken` | `StaticCredentialsProvider` with the token |
| `refreshCredentials` + `refreshCredentialsInterval` | `RefreshCredentialsProvider(provider, refreshThresholdSeconds)` |
| Unsigned request | `AnonymousCredentialsProvider` |
| Your own fetch | An object implementing `CredentialsProvider` |

```ts
// v1
const client = new Client({
  accessKeyId: 'ak',
  accessKeySecret: 'sk',
  refreshCredentials: async () => await fetchFromMyBackend(),
  refreshCredentialsInterval: 300000,
});
```

```ts
// v2
import { Client, RefreshCredentialsProvider, StaticCredentialsProvider } from '@alicloud/oss-v2'

const client = new Client({
  region: 'cn-hangzhou',
  credentialsProvider: new RefreshCredentialsProvider(
    new StaticCredentialsProvider('ak', 'sk'),
    300,
  ),
})
```

A custom provider is any object with `getCredentials()`:

```ts
import type { Credentials, CredentialsProvider } from '@alicloud/oss-v2'

const provider: CredentialsProvider = {
  getCredentials(): Promise<Credentials> {
    return fetchFromMyBackend()
  },
}
```

The environment-variable provider belongs to Node and is not in this har.

## Request cancellation

V1 cannot cancel a request in flight. V2 takes an `AbortSignalLike` in `OperationOptions` and reports a
cancellation as `CanceledError`.

```ts
// v2
import { CanceledError, GetObject, OperationError } from '@alicloud/oss-v2'
import type { AbortSignalLike } from '@alicloud/oss-v2'

const signal: AbortSignalLike = myDeadlineSignal
try {
  await client.send(new GetObject({ bucket: bucket, key: key }), { signal: signal })
} catch (error) {
  const canceled = error instanceof CanceledError
    ? error
    : error instanceof OperationError
      ? error.contains((inner: Error) => inner instanceof CanceledError)
      : undefined
  if (canceled instanceof CanceledError) console.log('cancelled')
}
```

OpenHarmony has no global `AbortController`, so build the signal yourself; the `Cancellation` sample
shows a minimal one.

## Enums and constants

V1 exports enums for the fixed values; V2 takes the wire value as a string and documents the valid set
on each field.

| V1 | V2 |
|:---|:---|
| `EStorageClass.IA` | `'IA'` |
| `EBucketAcl.PRIVATE` | `'private'` |
| `EObjectAcl.PUBLIC_READ` | `'public-read'` |
| `EDataRedundancyType.ZRS` | `'ZRS'` |
| `EVersionStatus.ENABLED` | `'Enabled'` |
| `ESSEAlgorithm.AES256` | `'AES256'` |
| `ERestorePriority.STANDARD` | `'Standard'` |
| `EMetadataDirective.REPLACE` | `'REPLACE'` |
| `ETaggingDirective.REPLACE` | `'Replace'` |
| `ESignVersion.V1` | `signerVersion: 'v1'` |

The values are identical, so this is a mechanical replacement. Where a field only accepts a couple of
values, V2 says so in its doc comment.

## Retry and clock skew

V1 does not retry unless you raise `retryMax`, and lets you correct the local clock with
`amendTimeSkewed`. V2 retries three attempts by default with full-jitter exponential backoff, and
corrects clock skew on its own when the service reports `RequestTimeTooSkewed`.

| V1 | V2 |
|:---|:---|
| `retryMax: n` | `retryMaxAttempts: n` |
| `setRetryMax()` | `OperationOptions.retryMaxAttempts` |
| `setDelay()` | `StandardRetryer({ baseDelayMs, maxBackoffMs })` as `retryer` |
| `setRequestErrorShouldRetry()` | `StandardRetryer({ errorRetryables: [...] })` |
| `amendTimeSkewed()` | Automatic |

```ts
import { Client, RefreshCredentialsProvider, StandardRetryer, StaticCredentialsProvider } from '@alicloud/oss-v2'

const client = new Client({
  region: 'cn-hangzhou',
  credentialsProvider: new RefreshCredentialsProvider(new StaticCredentialsProvider('ak', 'sk')),
  retryer: new StandardRetryer({ maxAttempts: 5, baseDelayMs: 200, maxBackoffMs: 9000 }),
})
```

## HTTP stack and session

V1 builds requests on `@kit.RemoteCommunicationKit` and either creates an `rcp.Session` for you or takes
one you made, which is why its README ends every example with
`client.requestHandler.getSession().close();`. V2 uses `@ohos.net.http` and has no session to hand back
— drop those calls, and drop any `session`, `maxSockets`, `customRequestFunction` or `proxy` object you
configured. To take over the transport in V2, implement `HttpTransport` and pass it as `Config.transport`.

The platform trade-offs are different too, and both are documented in
[README](README.md#platform-limitations): request bodies are buffered, a buffered response stops at
100 MiB, `readWriteTimeoutMs` is not an idle timeout, `insecureSkipVerify` and `enabledRedirect` have no
effect, and `proxyHost` accepts an unauthenticated HTTP proxy.

## Operations V1 does not model

All 29 V1 operations exist in V2. V2 adds 47 more, including the bucket management APIs V1 has no
access to:

- Object tagging and symlink: `PutObjectTagging`, `GetObjectTagging`, `DeleteObjectTagging`,
  `PutSymlink`, `GetSymlink`
- Image and object processing: `ProcessObject`, `AsyncProcessObject`
- Referer: `PutBucketReferer`, `GetBucketReferer`
- CORS: `PutBucketCors`, `GetBucketCors`, `DeleteBucketCors`
- Tags: `PutBucketTags`, `GetBucketTags`, `DeleteBucketTags`
- Policy: `PutBucketPolicy`, `GetBucketPolicy`, `GetBucketPolicyStatus`, `DeleteBucketPolicy`
- Encryption: `PutBucketEncryption`, `GetBucketEncryption`, `DeleteBucketEncryption`
- Logging: `PutBucketLogging`, `GetBucketLogging`, `DeleteBucketLogging`
- Public access block: `PutBucketPublicAccessBlock`, `GetBucketPublicAccessBlock`,
  `DeleteBucketPublicAccessBlock`
- Request payment: `PutBucketRequestPayment`, `GetBucketRequestPayment`
- Access monitor: `PutBucketAccessMonitor`, `GetBucketAccessMonitor`
- Storage quota: `PutBucketStorageQuota`, `GetBucketStorageQuota`, `DeleteBucketStorageQuota`
- Transfer acceleration: `PutBucketTransferAcceleration`, `GetBucketTransferAcceleration`
- Resource group: `PutBucketResourceGroup`, `GetBucketResourceGroup`
- HTTPS config: `PutBucketHttpsConfig`, `GetBucketHttpsConfig`
- Archive direct read: `PutBucketArchiveDirectRead`, `GetBucketArchiveDirectRead`
- Bucket and region information: `GetBucketStat`, `GetBucketLocation`, `DescribeRegions`
- Restore control: `CleanRestoredObject`

Anything still missing is reachable through `client.invokeOperation()`, which signs and retries a plain
`OperationInput` exactly like a typed command.

## Migration checklist

1. Swap the dependency: `@aliyun/oss` out, `@alicloud/oss-v2` in, and drop `@ohos/xml_js`, `mime` and
   `@types/mime` if nothing else uses them.
2. Change every import: `@aliyun/oss` to `@alicloud/oss-v2`, the default `Client` import to a named one,
   `RequestError` to `OperationError` and `ServiceError`.
3. Move the credentials into a `credentialsProvider`.
4. Strip the `oss-` prefix from `region`, or set `endpoint` explicitly.
5. Convert each call: `client.method({...})` to `client.send(new Method({...}))`.
6. Rename the request fields, with the table above; `queries` to `parameters` is the one that is easy to
   miss because it shows up on every operation.
7. Replace `res.origRes.status` / `res.data` with the flat result, and read object content through
   `result.body`.
8. Rewrite `catch (err) { if (err instanceof RequestError) ... }` around `OperationError.contains()`.
9. Turn `writeStream` downloads into `sinkFactory` or `getObjectToFile`, and `FilePath` uploads into
   `fileBody` or `putObjectFromFile`.
10. Delete the `getSession().close()` calls.
11. Replace the enums with their string values.
12. Move hand-rolled paging loops onto `client.paginate()` where it helps.
13. Re-check timeouts: one `timeout` became `connectTimeoutMs` plus `readWriteTimeoutMs`.
14. Run through [samples/harmony](https://github.com/aliyun/alibabacloud-oss-ts-sdk-v2/tree/main/samples/harmony)
    for the shape V2 expects of each operation.
