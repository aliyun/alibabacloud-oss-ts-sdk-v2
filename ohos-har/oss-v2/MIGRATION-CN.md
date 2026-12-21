# 迁移指南

[English](MIGRATION.md)

本指南说明如何将鸿蒙（ArkTS）SDK 从 V1（`@aliyun/oss`）升级到 V2（`@alicloud/oss-v2`）。V1 覆盖
ohpm 上已发布的 `1.0.0-beta.1` 与 `2.0.0-beta.1`，V2 对应 `0.1.0`。

npm 侧从 `ali-oss` 升级到 `@alicloud/oss-v2` 的说明见
[仓库根目录的迁移指南](../../MIGRATION.md)。

## 主要不兼容变更

- 包名由 `@aliyun/oss` 变为 `@alicloud/oss-v2`。
- V1 使用默认导出 `import Client from '@aliyun/oss'`；V2 全部使用具名导出。
- 凭证从 `accessKeyId` / `accessKeySecret` 字段改为 `credentialsProvider`。
- `region` 取值变化：V1 接受 `oss-cn-hangzhou` 并会归一化，V2 只接受地域 ID `cn-hangzhou`，不做归一化。
- 操作改为命令类（`PutObject`、`GetObject` 等），通过 `client.send()` 发送，不再是接收请求对象的客户端方法。
- 返回结果是一个扁平的类型化对象，V1 的 `{ origRes, data }` 包装不再存在。
- 错误类型变化：V1 抛出 `RequestError`；V2 抛出 `OperationError`，其 `cause` 链中携带 `ServiceError`。
  注意 V2 同样导出名为 `RequestError` 的类，但含义不同。
- 请求体由 `data` 改为 `body`，`writeStream` 改为 `sinkFactory`。
- 列举操作改由分页器类配合 `client.paginate()` 完成。
- `signatureUrl()` 改为 `client.presign()`，返回结构化结果而不是 URL 字符串。
- V1 的枚举（`EStorageClass`、`EBucketAcl` 等）取消，V2 直接使用字符串值。
- 不再需要手工关闭 `rcp.Session`：V2 基于 `@ohos.net.http`，自行管理传输生命周期。

## 安装

两个包都要求设备 API version 12 及以上。

```bash
ohpm uninstall @aliyun/oss
ohpm install @alicloud/oss-v2
```

`oh-package.json5` 中的依赖：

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

V1 会带入 `@ohos/xml_js`、`mime`、`@types/mime` 三个依赖；V2 的 HAR 不声明任何依赖。

若从源码构建 HAR 安装，见 [README-CN.md](README-CN.md) 中的 `npm run build:har` 与
`ohpm install --no-save` 步骤。

## 包名与导入路径

| V1 | V2 |
|:---|:---|
| `import Client, { RequestError, FilePath } from '@aliyun/oss'` | `import { Client, OperationError, ServiceError, fileBody } from '@alicloud/oss-v2'` |

V2 没有默认导出，按需具名导入即可；每个命令都是无副作用的导出，未被引用的操作不会进入产物。

类型同样从该包导入，ArkTS 要求类型导入单独成行：

```ts
import { Client, GetObject } from '@alicloud/oss-v2'
import type { OperationOptions, PresignResult } from '@alicloud/oss-v2'
```

## 配置项

V1 将客户端配置与传输配置放在同一个对象里；V2 保留同名概念，其余更名。

| V1 | V2 | 说明 |
|:---|:---|:------|
| `accessKeyId` / `accessKeySecret` / `securityToken` | `credentialsProvider` | 一律使用提供者 |
| `refreshCredentials` | `RefreshCredentialsProvider` | 包装另一个提供者 |
| `refreshCredentialsInterval` | `RefreshCredentialsProvider` 的构造参数 | |
| `region`，默认 `'oss-cn-hangzhou'` | `region`，无默认值 | V2 需写 `cn-hangzhou`；V1 两种写法都接受并会归一化 |
| `endpoint` | `endpoint` | 两版未设置时都由 `region` 推导 |
| `internal` | `useInternalEndpoint` | 更名 |
| `cname` | `useCname` | 更名 |
| `sldEnable` | `usePathStyle` | 含义相同，更名 |
| `secure` | `disableSsl` | 语义取反：V1 `secure: false` 等于 V2 `disableSsl: true` |
| `signVersion: ESignVersion.V4` | `signerVersion: 'v4'` | 默认都是 v4；V2 还支持 `'v1'` |
| `customSign` | `signer` | 提供 `Signer` 实现 |
| `additionalHeaders`（请求级） | `additionalHeaders`（客户端级） | V2 放在 `Config` 上 |
| `timeout`（默认 60000 ms） | `connectTimeoutMs`（5000）/ `readWriteTimeoutMs`（20000） | 拆分为连接与读写 |
| `retryMax`（默认 0） | `retryMaxAttempts`（默认 3） | V2 默认开启重试 |
| `requestErrorShouldRetry` | `retryer` 的 `errorRetryables` | 见[重试与时钟偏移](#重试与时钟偏移) |
| `proxy: rcp.ProxyConfiguration` | `proxyHost` | V2 取 URL 字符串；鸿蒙上仅支持无鉴权 HTTP 代理 |
| `isRequestPay` | 各请求上的 `requestPayer` | 从客户端级移到请求级 |
| `disabledMD5` | 各请求上的 `contentMd5` | V2 只对管控类接口自动添加 Content-MD5 |
| `userAgent` | `userAgent` | 相同 |
| -- | `useDualStackEndpoint` / `useAccelerateEndpoint` | 新增的域名选项 |
| -- | `disableAutoDetectMimeType` | V2 会依据 object key 推断 Content-Type |
| -- | `logger` | V2 日志接口 |
| -- | `transport` | 取代 `customRequestFunction` |
| `session` / `maxSockets` | -- | V2 不使用 `rcp.Session` |
| `headerEncoding` | -- | V2 固定按 UTF-8 编码请求头 |
| `useFetch` | -- | V2 自行选择平台传输实现 |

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

## 调用接口

V1 的每个客户端方法对应 V2 中同名的大驼峰命令类：用请求参数构造命令，再交给 `client.send()`。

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

V1 的部分列举方法带有别名，V2 保持一个 API 对应一个命令：

| V1 方法 | V2 命令 | 说明 |
|:---|:---|:------|
| `getBucket()` / `listObjects()` | `ListObjects` | 统一 |
| `getBucketV2()` / `listObjectsV2()` | `ListObjectsV2` | 统一 |
| `getBucketVersions()` / `listObjectVersions()` | `ListObjectVersions` | 统一 |
| `signatureUrl()` | `client.presign()` | 返回结构不同，见下文 |
| `calculatePostObjectSignature()` | -- | V2 未提供 |

## 请求字段名

命令入参沿用 V1 的小驼峰命名，需要改动的是下面这些：

| V1 字段 | V2 字段 | 涉及操作 |
|:---|:---|:------|
| `data` | `body` | `PutObject`、`AppendObject`、`UploadPart`、`InitiateMultipartUpload` |
| `useStream` | -- | 去掉即可；能否重放由请求体类型决定 |
| `writeStream` | `sinkFactory` | `GetObject` |
| `contentMD5` | `contentMd5` | 上传类请求 |
| `objectAcl` | `acl` | `PutObject`、`AppendObject`、`CopyObject` |
| `meta` | `metadata` | 上传与拷贝类请求 |
| `tagging: Record<string, string>` | `tagging: string` | 上传与拷贝类请求，形如 `TagA=A&TagB=B` |
| `createBucketConfig` | `createBucketConfiguration` | `PutBucket` |
| `copySourceBucket` / `copySourceKey` | `sourceBucket` / `sourceKey` | `CopyObject`、`UploadPartCopy` |
| `metaDataDirective` | `metadataDirective` | `CopyObject` |
| `queries` | `parameters` | 所有请求 |
| `customConfig.timeout` | `OperationOptions.readWriteTimeoutMs` | 见下文 |
| `customConfig.disabledMD5` | `contentMd5` | 直接给出需要的值，而不是关闭自动计算 |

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

单次调用的配置从请求对象移到了 `OperationOptions`，即 `send`、`invokeOperation` 和分页器的第二个参数：
`retryMaxAttempts`、`readWriteTimeoutMs`、`signal`。

## 返回结果

V1 返回 `{ origRes, data }`：原始响应放在 `origRes`，解析后的响应体放在 `data`，无响应体时该字段缺失。
V2 返回一个扁平对象，同时携带 HTTP 字段与解析后的字段。两版都会把 XML 字段名转为小驼峰并做类型转换，
因此 V1 中 `data.contents[i].size` 是数值，在 V2 中同样是数值。

| | V1 | V2 |
|:---|:---|:---|
| 状态码 | `res.origRes.status` | `result.statusCode`，另有 `result.status` |
| 响应头 | `res.origRes.headers` | `result.headers`，key 统一小写 |
| 请求 ID | `res.origRes.headers['x-oss-request-id']` | `result.requestId` |
| 解析后的响应体 | `res.data` | 结果对象本身，如 `result.contents` |
| 文件内容 | `res.data`（`ArrayBuffer`） | `await result.body?.bytes()`、`.text()`、`.stream()` |
| `rcp` 原始字段（`cookies`、`timeInfo` 等） | `res.origRes.*` | -- |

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

## 错误处理

V1 用一个 `RequestError` 同时表示服务端失败与客户端失败，服务端的错误字段直接挂在该实例上。V2 将其
拆分：`send` 以 `OperationError` 拒绝（其中带有出错的操作名），服务端详情位于其 `cause` 链上的
`ServiceError`。

| V1 | V2 |
|:---|:---|
| `err.code` | `service.code` |
| `err.message` | `service.errorMessage` |
| `err.requestId` | `service.requestId` |
| `err.status` | `service.statusCode` |
| `err.ec` | `service.ec` |
| `err.hostId` | `service.hostId` |
| -- | `error.opName`，出错的操作名 |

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

需要特别注意两点：

- **不要读取 `service.message`。** `ServiceError.errorMessage` 才是服务端返回的消息；`message` 是已经
  拼入状态码、错误码与请求 ID 的组合文本。
- **`RequestError` 这个名字被复用了。** V2 也导出 `RequestError`，它表示的是传输层失败，也就是 V1 中那些
  没有服务端字段的 `RequestError`。若迁移后的代码仍只判断 `err instanceof RequestError` 并读取 `err.code`，
  就会漏掉全部服务端错误；应改为判断 `OperationError` 并在其链上查找 `ServiceError`。

V2 还为 V1 笼统上报的失败提供了专门类型：`ParamRequiredError`、`ParamInvalidError`、
`SerializationError`、`DeserializationError`、`CredentialsError`、`CanceledError`、`StreamConsumedError`、
`NotSupportedError`。它们与 `RequestError` 一样都继承自 `OssError`。

## 上传文件

V1 在 `data` 中传入 `FilePath` 包装对象或已打开的 `fs.File`，流式上传再加 `useStream`。V2 用
`fileBody()` 处理文件路径，或直接使用 `putObjectFromFile()` 辅助方法。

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

// 或者不显式构造请求体
await client.putObjectFromFile({ bucket: bucket, key: key }, '/data/.../local.txt')
```

`fileBody()` 返回的请求体可重放，因此上传失败仍会重试；`StreamContent` 不可重放，只会发送一次。
详见[平台限制](README-CN.md#平台限制)：请求体会先缓冲，一次性请求体不参与重试。

## 下载文件

V1 需要在 `writeStream` 中传入 `rcp` 写流并自行关闭。V2 或者把响应体缓冲下来，或者通过 `sinkFactory`
写出；常见场景直接用 `getObjectToFile()`。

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

// 或者
await client.getObjectToFile({ bucket: bucket, key: key }, '/data/.../local.txt')
```

不指定 `sinkFactory` 时响应体会被缓冲，而鸿蒙上单个缓冲响应上限为 100 MiB——更大的对象必须使用 sink。
`FileSinkFactory` 还支持 `offset`，可用来按分片顺序或并发写入同一文件，参见 `UseFileSink` 示例。

## 分页

V1 没有提供分页器，需要自行读取 `isTruncated` 并把 `nextContinuationToken` 或 `nextMarker` 回填。
V2 保留了这种写法，同时提供 `client.paginate()`。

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

可用分页器：`ListObjectsV2Paginator`、`ListObjectsPaginator`、`ListObjectVersionsPaginator`、
`ListMultipartUploadsPaginator`、`ListPartsPaginator`、`ListBucketsPaginator`。

## 预签名 URL

V1 的 `signatureUrl()` 接收一个普通请求对象并解析为 URL 字符串，`expires` 在 `ESignVersion.V4` 下表示
秒数、在 V1 签名下表示 `Date`。V2 对一个命令签名，并给出完整描述。

```ts
// v1
const url = await client.signatureUrl({ bucket, key, expires: 600 });
```

```ts
// v2
const result = await client.presign(new GetObject({ bucket: bucket, key: key }), { expiresInSeconds: 600 })
console.log(result.method, result.url, result.expiration, JSON.stringify(result.signedHeaders))
```

请把 `signedHeaders` 一并交给使用方：调用该 URL 时必须原样携带这些请求头，否则验签会失败。可预签名的
命令在各接口的文档注释中已标注。

V1 的 `calculatePostObjectSignature()` 在 V2 中没有对应实现。表单直传所需的 policy 与签名需由业务代码
或后端服务生成。

## 凭证

V1 把凭证保存在客户端上，通过 `refreshCredentials` 刷新。V2 每次请求都向提供者索取凭证。

| V1 | V2 |
|:---|:---|
| `accessKeyId` / `accessKeySecret` | `StaticCredentialsProvider` |
| `accessKeyId` / `accessKeySecret` / `securityToken` | 带 token 的 `StaticCredentialsProvider` |
| `refreshCredentials` + `refreshCredentialsInterval` | `RefreshCredentialsProvider(provider, refreshThresholdSeconds)` |
| 匿名请求 | `AnonymousCredentialsProvider` |
| 自行获取凭证 | 实现 `CredentialsProvider` 接口的对象 |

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

自定义提供者只需实现 `getCredentials()`：

```ts
import type { Credentials, CredentialsProvider } from '@alicloud/oss-v2'

const provider: CredentialsProvider = {
  getCredentials(): Promise<Credentials> {
    return fetchFromMyBackend()
  },
}
```

环境变量凭证提供者属于 Node，不在本 HAR 中。

## 请求取消

V1 无法取消正在执行的请求。V2 在 `OperationOptions` 中接收 `AbortSignalLike`，取消以 `CanceledError`
上报。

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

OpenHarmony 没有全局 `AbortController`，需要自行实现该信号；`Cancellation` 示例给出了一个最简实现。

## 枚举与常量

V1 为固定取值导出枚举；V2 直接接收协议中的字符串值，并在字段的文档注释中列出可用取值。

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

两者的取值完全一致，因此这一改动可以机械替换。

## 重试与时钟偏移

V1 只有在设置 `retryMax` 后才会重试，并通过 `amendTimeSkewed` 手工修正时钟偏差。V2 默认按带完全抖动的
指数退避重试三次，并在服务端返回 `RequestTimeTooSkewed` 时自动修正时钟偏差。

| V1 | V2 |
|:---|:---|
| `retryMax: n` | `retryMaxAttempts: n` |
| `setRetryMax()` | `OperationOptions.retryMaxAttempts` |
| `setDelay()` | 传入 `StandardRetryer({ baseDelayMs, maxBackoffMs })` 作为 `retryer` |
| `setRequestErrorShouldRetry()` | `StandardRetryer({ errorRetryables: [...] })` |
| `amendTimeSkewed()` | 自动处理 |

```ts
import { Client, RefreshCredentialsProvider, StandardRetryer, StaticCredentialsProvider } from '@alicloud/oss-v2'

const client = new Client({
  region: 'cn-hangzhou',
  credentialsProvider: new RefreshCredentialsProvider(new StaticCredentialsProvider('ak', 'sk')),
  retryer: new StandardRetryer({ maxAttempts: 5, baseDelayMs: 200, maxBackoffMs: 9000 }),
})
```

## 网络栈与会话

V1 基于 `@kit.RemoteCommunicationKit` 发请求，会话由 SDK 自动创建或使用你传入的 `rcp.Session`，因此其
README 的每个示例都以 `client.requestHandler.getSession().close();` 结尾。V2 使用 `@ohos.net.http`，
没有需要业务方归还的会话——请删除这些关闭调用，同时删除 `session`、`maxSockets`、`customRequestFunction`
以及对象形式的 `proxy` 配置。若要在 V2 中接管传输层，实现 `HttpTransport` 并作为 `Config.transport` 传入。

平台限制也不相同，两版差异已在 [README-CN.md](README-CN.md#平台限制) 中说明：请求体会缓冲、缓冲响应上限
100 MiB、`readWriteTimeoutMs` 不是空闲超时、`insecureSkipVerify` 与 `enabledRedirect` 不生效、
`proxyHost` 仅支持无鉴权 HTTP 代理。

## V1 未覆盖的接口

V1 的 29 个操作在 V2 中全部存在，V2 另外新增 47 个，其中多数是 V1 完全没有的桶级管控接口：

- 对象标签与软链接：`PutObjectTagging`、`GetObjectTagging`、`DeleteObjectTagging`、`PutSymlink`、`GetSymlink`
- 图片与对象处理：`ProcessObject`、`AsyncProcessObject`
- 防盗链：`PutBucketReferer`、`GetBucketReferer`
- CORS：`PutBucketCors`、`GetBucketCors`、`DeleteBucketCors`
- 桶标签：`PutBucketTags`、`GetBucketTags`、`DeleteBucketTags`
- 授权策略：`PutBucketPolicy`、`GetBucketPolicy`、`GetBucketPolicyStatus`、`DeleteBucketPolicy`
- 加密：`PutBucketEncryption`、`GetBucketEncryption`、`DeleteBucketEncryption`
- 日志：`PutBucketLogging`、`GetBucketLogging`、`DeleteBucketLogging`
- 阻止公共访问：`PutBucketPublicAccessBlock`、`GetBucketPublicAccessBlock`、`DeleteBucketPublicAccessBlock`
- 请求者付费：`PutBucketRequestPayment`、`GetBucketRequestPayment`
- 访问追踪：`PutBucketAccessMonitor`、`GetBucketAccessMonitor`
- 预留空间配额：`PutBucketStorageQuota`、`GetBucketStorageQuota`、`DeleteBucketStorageQuota`
- 传输加速：`PutBucketTransferAcceleration`、`GetBucketTransferAcceleration`
- 资源组：`PutBucketResourceGroup`、`GetBucketResourceGroup`
- HTTPS 配置：`PutBucketHttpsConfig`、`GetBucketHttpsConfig`
- 归档直读：`PutBucketArchiveDirectRead`、`GetBucketArchiveDirectRead`
- 桶与地域信息：`GetBucketStat`、`GetBucketLocation`、`DescribeRegions`
- 解冻控制：`CleanRestoredObject`

仍未建模的接口可通过 `client.invokeOperation()` 调用：它接收普通的 `OperationInput`，并按与类型化命令
相同的方式签名和重试。

## 迁移检查清单

1. 更换依赖：移除 `@aliyun/oss`，加入 `@alicloud/oss-v2`；若无其他使用方，一并移除 `@ohos/xml_js`、
   `mime`、`@types/mime`。
2. 修改所有 import：包名改为 `@alicloud/oss-v2`，默认导出改具名导出，`RequestError` 改为
   `OperationError` 与 `ServiceError`。
3. 把凭证改为 `credentialsProvider`。
4. `region` 去掉 `oss-` 前缀，或显式设置 `endpoint`。
5. 逐个改写调用：`client.method({...})` 改为 `client.send(new Method({...}))`。
6. 按上表重命名字段，注意所有请求都涉及的 `queries` → `parameters`。
7. 用扁平结果替换 `res.origRes.status` / `res.data`，文件内容改由 `result.body` 读取。
8. 将 `catch (err) { if (err instanceof RequestError) ... }` 改写为基于 `OperationError.contains()` 的判断。
9. `writeStream` 下载改为 `sinkFactory` 或 `getObjectToFile`；`FilePath` 上传改为 `fileBody` 或
   `putObjectFromFile`。
10. 删除 `getSession().close()` 调用。
11. 枚举替换为字符串值。
12. 将手写翻页循环迁移到 `client.paginate()`。
13. 复核超时配置：一个 `timeout` 拆成了 `connectTimeoutMs` 与 `readWriteTimeoutMs`。
14. 参照 [samples/harmony](https://github.com/aliyun/alibabacloud-oss-ts-sdk-v2/tree/main/samples/harmony)
    确认每个操作在 V2 中的写法。
