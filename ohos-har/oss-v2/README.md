# Alibaba Cloud OSS SDK for OpenHarmony

English | [简体中文](README-CN.md)

alibabacloud-oss-ts-sdk-v2 is the v2 of the OSS SDK for the TypeScript programming language. This
package is its OpenHarmony (ArkTS) har.

## About

> - This TypeScript SDK is based on the official APIs of [Alibaba Cloud OSS](http://www.aliyun.com/product/oss/).
> - Alibaba Cloud Object Storage Service (OSS) is a cloud storage service provided by Alibaba Cloud, featuring massive capacity, security, a low cost, and high reliability.
> - The OSS can store any type of files and therefore applies to various websites, development enterprises and developers.
> - With this SDK, you can upload, download and manage data on any app anytime and anywhere conveniently.

## Features

- **Typed operations** — the specialized API: one command per operation (`PutObject`, `GetObject`, `ListObjectsV2`, …), each a separate named export, that you construct and pass to `client.send` for a typed result.
- **Generic operation** — the generic API: `client.invokeOperation` calls any OSS API the SDK does not model yet, from a plain `OperationInput`, signed and retried exactly like a typed one.
- **Extended operations** — client helpers over the typed operations, like `isObjectExist` / `isBucketExist` (a boolean, not a result) and `putObjectFromFile` / `getObjectToFile` (file transfer over the app sandbox filesystem).
- **Presigned URLs** — `client.presign` for `GetObject`, `PutObject` and the other presignable operations.
- **Pagination** — `client.paginate` walks a list operation (`ListObjectsV2`, `ListObjectVersions`, `ListParts`, `ListBuckets`, …) page by page as an async iterator, following the cursor for you.
- **Automatic retry** — exponential backoff with full jitter for transient failures, configurable or replaceable.
- **Request cancellation** — pass an `AbortSignalLike` the SDK honours in flight.
- **Credential providers** — built-in providers for static (AccessKey or STS) and anonymous credentials, plus `RefreshCredentialsProvider` and custom providers. The environment-variable provider belongs to Node and is not in this har.
- **Tree-shaking friendly** — those command exports are side-effect-free ESM, so a bundle carries only the operations it imports, not the whole API surface.

## Running Environment

- Built against HarmonyOS `5.0.0(12)`: the device API version is 12 or above.
- An ArkTS (stage model) module of a DevEco Studio project.

## Installation

### Install through ohpm

```bash
ohpm install @alicloud/oss-v2
```

### Install from source

Build the repository, pack the har, then install it in your project.

```bash
git clone https://github.com/aliyun/alibabacloud-oss-ts-sdk-v2.git
cd alibabacloud-oss-ts-sdk-v2
npm install
npm run build:har
```

```bash
# in your project, with "@alicloud/oss-v2": "^0.1.0" in oh-package.json5;
# --no-save leaves that version range as written
ohpm install --no-save ../alibabacloud-oss-ts-sdk-v2/alicloud-oss-v2-*.har
```

## Quick start

The snippet is ArkTS: import named exports from the package, and await inside an `async` function.

A device must never carry a long-lived AccessKey, so sign with STS credentials your own backend hands
out. To rotate them, implement `CredentialsProvider` instead of holding one set — the SDK calls it for
every request.

```ts
import { Client, GetObject, StaticCredentialsProvider } from '@alicloud/oss-v2'

// Fill these in with credentials from your own backend.
const accessKeyId = ''
const accessKeySecret = ''
const securityToken = ''

async function getHello(): Promise<void> {
  const client = new Client({
    region: 'cn-hangzhou',
    // Optional. Derived from `region` when unset.
    // endpoint: 'https://oss-cn-hangzhou.aliyuncs.com',
    credentialsProvider: new StaticCredentialsProvider(accessKeyId, accessKeySecret, securityToken),
  })
  const result = await client.send(new GetObject({ bucket: 'my-bucket', key: 'sample/hello.txt' }))
  console.log('status ' + String(result.statusCode) + ' ' + result.contentType)
  console.log((await result.body?.text()) ?? '')
}
```

## Error handling

When the service reported the failure, `send` rejects with an `OperationError` naming the operation,
and the `ServiceError` carrying the code, message and request id sits down that error's `cause` chain.
When no `ServiceError` is present, inspect the original error and its `cause` chain for details; some
failures are not wrapped — a malformed bucket name, say, arrives bare.

```ts
import { GetObject, OperationError, ServiceError } from '@alicloud/oss-v2'

async function getHelloChecked(): Promise<void> {
  try {
    const result = await client.send(new GetObject({ bucket: 'my-bucket', key: 'sample/hello.txt' }))
    console.log('status ' + String(result.statusCode))
  } catch (error) {
    const service: Error | undefined =
      error instanceof OperationError ? error.contains((e: Error) => e instanceof ServiceError) : undefined
    if (service instanceof ServiceError) {
      // `errorMessage`, not `message`: the latter is a composite that already folds in the fields below.
      console.error('operation:  ' + (error as OperationError).opName)
      console.error('code:       ' + service.code)
      console.error('message:    ' + service.errorMessage)
      console.error('requestId:  ' + service.requestId)
      console.error('statusCode: ' + String(service.statusCode))
      console.error('ec:         ' + service.ec)
    } else {
      // There is no service-error metadata or request id to quote; inspect the error chain instead.
      console.error('request failed: ' + String(error))
    }
  }
}
```

## Platform limitations

These are limits of `@ohos.net.http`, not of the operations themselves.

- **Request bodies are buffered.** A file goes in as a path, through `fileBody` or `putObjectFromFile`, and a cursor through `streamBody`. Declare a stream's `length`. A one-shot body is never retried, so a failed upload fails rather than resends.
- **A buffered response is capped at 100 MiB.** A larger download takes a `sinkFactory` instead — see the `UseMemorySink` and `UseFileSink` samples.
- **`readWriteTimeoutMs` is not an idle timeout.** This transport leaves it at 0; `connectTimeoutMs` is passed through.
- **`insecureSkipVerify` has no effect.**
- **`enabledRedirect` has no effect.**
- **`proxyHost` accepts an unauthenticated HTTP proxy only.**

## Samples

Runnable samples for every operation live under
[samples/harmony](https://github.com/aliyun/alibabacloud-oss-ts-sdk-v2/tree/main/samples/harmony) in
the repository, organised as one sample per API operation plus scenario samples for presigning, STS
credentials, cancellation and downloading through a sink. The directory is its own DevEco project and
its [INDEX.md](https://github.com/aliyun/alibabacloud-oss-ts-sdk-v2/blob/main/samples/harmony/INDEX.md)
carries the platform limitations in full. Node and browser samples live beside it in
[samples](https://github.com/aliyun/alibabacloud-oss-ts-sdk-v2/tree/main/samples).

## Migration Guide

If you are upgrading from V1 (`@aliyun/oss`), the Harmony OS SDK for the same service, see the [Migration Guide](MIGRATION.md) for a detailed comparison of API changes, configuration, error handling, and more.

## License

Apache License 2.0. See [LICENSE](./LICENSE).
