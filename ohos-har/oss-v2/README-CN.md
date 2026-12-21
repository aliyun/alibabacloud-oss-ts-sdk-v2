# Alibaba Cloud OSS SDK for OpenHarmony

[English](README.md) | 简体中文

alibabacloud-oss-ts-sdk-v2 是 OSS 面向 TypeScript 的第二版 SDK。本包是其 OpenHarmony（ArkTS）HAR。

## 关于

> - 此 TypeScript SDK 基于[阿里云对象存储服务](http://www.aliyun.com/product/oss/)官方 API 构建。
> - 阿里云对象存储（Object Storage Service，简称 OSS）是阿里云提供的海量、安全、低成本、高可靠的云存储服务。
> - OSS 适合存放任意类型的文件，适用于各种网站、开发企业及开发者。
> - 使用此 SDK，您可以方便地在任何应用、任何时间、任何地点上传、下载和管理数据。

## 特性

- **类型化操作** — 专用 API：每个操作对应一个命令（`PutObject`、`GetObject`、`ListObjectsV2` 等），每个都是独立的具名导出；构造命令后传给 `client.send`，即可获得类型化结果。
- **泛化操作** — 泛化 API：通过普通的 `OperationInput` 调用 `client.invokeOperation`，可以访问 SDK 尚未建模的任意 OSS API；请求会像类型化操作一样经过签名和重试。
- **扩展操作** — 构建在类型化操作之上的客户端辅助方法，例如 `isObjectExist` / `isBucketExist`（返回布尔值而非结果）以及 `putObjectFromFile` / `getObjectToFile`（在应用沙箱文件系统上进行文件收发）。
- **预签名 URL** — 通过 `client.presign` 为 `GetObject`、`PutObject` 及其他支持预签名的操作生成 URL。
- **分页器** — `client.paginate` 以异步迭代器的方式逐页遍历列举操作（`ListObjectsV2`、`ListObjectVersions`、`ListParts`、`ListBuckets` 等），并自动跟踪翻页游标。
- **自动重试** — 针对瞬时故障采用带完全抖动的指数退避策略，可进行配置或替换。
- **请求取消** — 传入 `AbortSignalLike`，即可取消正在执行的请求。
- **凭证提供者** — 内置静态凭证（AccessKey 或 STS）与匿名凭证提供者，同时支持 `RefreshCredentialsProvider` 和自定义提供者。环境变量凭证提供者属于 Node，不在本 HAR 中。
- **Tree-shaking 友好** — 命令采用无副作用的 ESM 具名导出，因此打包结果只包含实际导入的操作，而非完整 API。

## 环境要求

- 基于 HarmonyOS `5.0.0(12)` 构建：设备 API version 为 12 及以上。
- DevEco Studio 工程中的 ArkTS（Stage 模型）模块。

## 安装方法

### 通过 ohpm 安装

```bash
ohpm install @alicloud/oss-v2
```

### 通过源码安装

构建本仓库并打包 HAR，然后在您的项目中安装：

```bash
git clone https://github.com/aliyun/alibabacloud-oss-ts-sdk-v2.git
cd alibabacloud-oss-ts-sdk-v2
npm install
npm run build:har
```

```bash
# 在您的项目中，先在 oh-package.json5 中配置 "@alicloud/oss-v2": "^0.1.0"
# --no-save 会保留已配置的版本范围
ohpm install --no-save ../alibabacloud-oss-ts-sdk-v2/alicloud-oss-v2-*.har
```

## 快速开始

以下代码为 ArkTS 写法：从包中导入具名导出，并在 `async` 函数内使用 `await`。

设备不得携带长期 AccessKey，因此请使用自有后端下发的 STS 凭证签名。需要轮转时，请实现
`CredentialsProvider` 而不是固定保存一组凭证，SDK 在为每个请求签名时都会调用它。

```ts
import { Client, GetObject, StaticCredentialsProvider } from '@alicloud/oss-v2'

// 填入从自有后端获取的 STS 凭证。
const accessKeyId = ''
const accessKeySecret = ''
const securityToken = ''

async function getHello(): Promise<void> {
  const client = new Client({
    region: 'cn-hangzhou',
    // 可选。未设置时将根据 region 推导。
    // endpoint: 'https://oss-cn-hangzhou.aliyuncs.com',
    credentialsProvider: new StaticCredentialsProvider(accessKeyId, accessKeySecret, securityToken),
  })
  const result = await client.send(new GetObject({ bucket: 'my-bucket', key: 'sample/hello.txt' }))
  console.log('status ' + String(result.statusCode) + ' ' + result.contentType)
  console.log((await result.body?.text()) ?? '')
}
```

## 错误处理

当服务端返回失败响应时，`send` 会抛出一个标明操作名称的 `OperationError`；真正携带错误码、错误信息和请求 ID 的 `ServiceError`，则在它的 `cause` 链中。若错误链里没有 `ServiceError`，可顺着原始错误及其 `cause` 链排查；有些错误不会被包装，例如 Bucket 名称格式错误就会直接抛出。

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
      // 使用 errorMessage 而非 message：message 已经组合了下列字段。
      console.error('operation:  ' + (error as OperationError).opName)
      console.error('code:       ' + service.code)
      console.error('message:    ' + service.errorMessage)
      console.error('requestId:  ' + service.requestId)
      console.error('statusCode: ' + String(service.statusCode))
      console.error('ec:         ' + service.ec)
    } else {
      // 此时没有可输出的服务端错误元数据或请求 ID，请继续检查错误链。
      console.error('request failed: ' + String(error))
    }
  }
}
```

## 平台限制

以下限制来自 `@ohos.net.http`，而非操作本身。

- **请求体会整体缓冲。** 文件以路径形式传入，通过 `fileBody` 或 `putObjectFromFile`；游标通过 `streamBody`。请为流声明 `length`。一次性请求体不会被重试，上传失败即失败，不会重发。
- **缓冲响应上限为 100 MiB。** 更大的下载需改用 `sinkFactory`，参见 `UseMemorySink` 与 `UseFileSink` 示例。
- **`readWriteTimeoutMs` 不是空闲超时。** 该传输层将其置为 0；`connectTimeoutMs` 会透传。
- **`insecureSkipVerify` 无效。**
- **`enabledRedirect` 无效。**
- **`proxyHost` 仅支持无鉴权的 HTTP 代理。**

## 示例

仓库中的
[samples/harmony](https://github.com/aliyun/alibabacloud-oss-ts-sdk-v2/tree/main/samples/harmony)
提供每个操作的可运行示例，按“每个 API 操作一个示例”组织，并包含预签名、STS 凭证、请求取消、经由 sink
下载等场景示例。该目录本身就是一个 DevEco 工程，其
[INDEX.md](https://github.com/aliyun/alibabacloud-oss-ts-sdk-v2/blob/main/samples/harmony/INDEX.md)
完整列出了上述平台限制。Node 与浏览器示例位于同级的
[samples](https://github.com/aliyun/alibabacloud-oss-ts-sdk-v2/tree/main/samples) 目录。

## 迁移指南

如果您正从 V1（`@aliyun/oss`，同一服务的鸿蒙 SDK）升级，请参阅[迁移指南](MIGRATION-CN.md)，了解 API 变更、配置方式、错误处理等详细对比。

## 许可协议

Apache License 2.0，请参阅 [LICENSE](./LICENSE)。
