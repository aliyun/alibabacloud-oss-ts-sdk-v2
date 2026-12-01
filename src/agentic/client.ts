import { Client } from '../client.js'
import type { Config } from '../config.js'
import { ParamInvalidError, ParamRequiredError } from '../error/types.js'
import type { OssError } from '../error/types.js'
import type {
  BucketNameResolver,
  ClientOptions,
  ClientOptionsFn,
  Command,
  EndpointProvider,
  OperationInput,
  OperationOptions,
  OperationOutput,
  Paginator,
} from '../types.js'
import { UrlStyleType } from '../types.js'
import { assertHostLabel, parseEndpoint } from '../utils/endpoint.js'
import type { ParsedEndpoint } from '../utils/endpoint.js'
import { shallowClone } from '../utils/record.js'
import { escapePath } from '../utils/uri.js'
import { isValidAccountId, isValidRegion } from '../utils/validation.js'

/** The suffix the agentic bucket namespace appends to every full name. */
const AGENTIC_BUCKET_SUFFIX = 'ab-apsr'
/** The suffix the bucket-space namespace appends to every full name. */
const BUCKET_SPACE_SUFFIX = 'bs-apsr'
/** The literal host-label segment that stands in for the account ID and region. */
const ALIAS_TOKEN = 'alias'
/** The `User-Agent` prefix a client created here adds. */
const AGENTIC_USER_AGENT = 'agentic-client'

/** The configuration error, if any, for the account ID and region an agentic bucket name embeds. */
function checkConfig(accountId: string | undefined, region: string | undefined): OssError | undefined {
  if (accountId === undefined || accountId.length === 0) return new ParamRequiredError('Config.accountId')
  if (!isValidAccountId(accountId)) return new ParamInvalidError('Config.accountId')
  if (region === undefined || region.length === 0) return new ParamRequiredError('Config.region')
  if (!isValidRegion(region)) return new ParamInvalidError('Config.region')
  return undefined
}

/** Expands `bucket` to `{bucket}-{accountId}-{region}-{suffix}`. */
function buildFullName(bucket: string, accountId: string, region: string, suffix: string): string {
  return bucket + '-' + accountId + '-' + region + '-' + suffix
}

/** Builds the short alias label `{bucket}-alias-{suffix}`, used only as the leftmost DNS label. */
function buildAliasLabel(bucket: string, suffix: string): string {
  return bucket + '-' + ALIAS_TOKEN + '-' + suffix
}

/**
 * Addresses and signs the requests of an agentic client. A short bucket name resolves to
 * `{bucket}-{accountId}-{region}-{suffix}`, which is the signing name; `buildUrl` puts that name in
 * the host or path. With the alias URL style the host label shrinks back to
 * `{bucket}-alias-{suffix}`, and only the signature keeps the full name.
 */
class AgenticProvider implements BucketNameResolver, EndpointProvider {
  private readonly accountId: string
  private readonly region: string
  private readonly endpoint: ParsedEndpoint | undefined
  private readonly suffix: string
  private readonly urlStyle: UrlStyleType
  /** Found at construction and thrown on the first use; absent when the settings are usable. */
  private readonly configError: OssError | undefined

  constructor(config: Config, endpoint: ParsedEndpoint | undefined, suffix: string, urlStyle: UrlStyleType) {
    this.accountId = config.accountId ?? ''
    this.region = config.region ?? ''
    this.endpoint = endpoint
    this.suffix = suffix
    this.urlStyle = urlStyle
    this.configError = checkConfig(config.accountId, config.region)
  }

  buildBucketName(input: OperationInput): string {
    if (input.bucket === undefined) throw new ParamRequiredError('bucket')
    return this.resolveBucketName(input.bucket)
  }

  /** Expands `bucket` to `{bucket}-{accountId}-{region}-{suffix}`, for the URL and the signature. */
  private resolveBucketName(bucket: string): string {
    if (this.configError !== undefined) throw this.configError
    return buildFullName(bucket, this.accountId, this.region, this.suffix)
  }

  buildUrl(input: OperationInput): string {
    const endpoint = this.endpoint
    if (endpoint === undefined) throw new ParamInvalidError('Config.endpoint')

    let host = endpoint.host
    const paths: string[] = []

    if (input.bucket !== undefined) {
      const fullName = this.resolveBucketName(input.bucket)
      switch (this.urlStyle) {
        case UrlStyleType.PATH:
          paths.push(fullName)
          // A bucket operation must end in a slash, or OSS reads the bucket as an object key.
          if (input.key === undefined) paths.push('')
          break
        case UrlStyleType.VIRTUAL_HOSTED_ALIAS: {
          const label = buildAliasLabel(input.bucket, this.suffix)
          assertHostLabel(label)
          host = label + '.' + endpoint.host
          break
        }
        default:
          // `VIRTUAL_HOSTED`, `CNAME`, and any value that is not a `UrlStyleType` at all.
          assertHostLabel(fullName)
          host = fullName + '.' + endpoint.host
          break
      }
    }

    if (input.key !== undefined) paths.push(escapePath(input.key, false))

    return endpoint.scheme + '://' + host + '/' + paths.join('/')
  }
}

/** Marks the client as an agentic one in its `User-Agent`, keeping the caller identifier after it. */
function withAgenticUserAgent(config: Config): Config {
  const copy = shallowClone(config)
  copy.userAgent = config.userAgent === undefined ? AGENTIC_USER_AGENT : AGENTIC_USER_AGENT + '/' + config.userAgent
  return copy
}

/** Installs the addressing that expands every bucket name before the URL and the signature. */
function agenticOptionsFn(config: Config, suffix: string): ClientOptionsFn {
  return (options: ClientOptions): void => {
    const provider = new AgenticProvider(
      config,
      parseEndpoint(options.endpoint, config.disableSsl === true ? 'http' : 'https'),
      suffix,
      options.urlStyle,
    )
    options.bucketNameResolver = provider
    options.endpointProvider = provider
  }
}

/**
 * The client for agentic bucket configuration. Every request's short bucket name is expanded from
 * `Config.accountId` and `Config.region`: with bucket `my-agentic`, account `1234567890123456` and
 * region `cn-hangzhou`, the name is `my-agentic-1234567890123456-cn-hangzhou-ab-apsr`. Both settings
 * are therefore required and must be valid; a missing or invalid value is reported on the first request.
 *
 * The client addresses buckets as `Config` says: virtual-hosted by default, `usePathStyle` for the
 * path form, and `useVirtualHostedAlias` for the `{bucket}-alias-{suffix}` host label.
 *
 * Only what configuration needs is exposed: `send` for a modeled command, `invokeOperation` for an
 * operation the SDK does not model, and `paginate` for a paginator. The object conveniences of
 * {@link Client} are deliberately absent. Both operation methods accept any command rather than only
 * the ones known today, so a new agentic operation needs no new client.
 */
export class AgenticBucketClient {
  private readonly client: Client

  /** Expands bucket names and marks the `User-Agent`; configuration errors are reported on the first request. */
  constructor(config: Config) {
    const agenticConfig = withAgenticUserAgent(config)
    this.client = new Client(agenticConfig, agenticOptionsFn(agenticConfig, AGENTIC_BUCKET_SUFFIX))
  }

  /** Runs one operation and returns its result, exactly as {@link Client.send} does. */
  async send<I, O>(command: Command<I, O>, options?: OperationOptions): Promise<O> {
    return await this.client.send(command, options)
  }

  /** Runs an operation the SDK does not model, signed and retried like any other. */
  async invokeOperation(input: OperationInput, options?: OperationOptions): Promise<OperationOutput> {
    return await this.client.invokeOperation(input, options)
  }

  /** Walks a paginator page by page, yielding each result. Consume it with `for await`. */
  paginate<O>(paginator: Paginator<O>, options?: OperationOptions): AsyncGenerator<O> {
    return paginator.pages(this, options)
  }
}

/**
 * Creates a client that operates on the bucket spaces of an agentic bucket. Every request's short
 * bucket name is expanded to `{bucket}-{accountId}-{region}-bs-apsr`, so `Config.accountId` and
 * `Config.region` are required and must be valid; a missing or invalid value is reported on the first request.
 *
 * A bucket space is a storage bucket, so this returns a full {@link Client} rather than an
 * {@link AgenticBucketClient}: object operations are the point.
 *
 * To use a plain `Client` instead, build the full name with {@link BucketSpaceHelper}.
 */
export function createBucketSpaceClient(config: Config): Client {
  const agenticConfig = withAgenticUserAgent(config)
  return new Client(agenticConfig, agenticOptionsFn(agenticConfig, BUCKET_SPACE_SUFFIX))
}

/**
 * Builds the full bucket space name `{prefix}-{accountId}-{region}-bs-apsr` for use with a plain
 * {@link Client}. The account ID and region are read from the config once, so one helper serves
 * every prefix. Nothing is validated: a missing value simply leaves a gap in the name.
 */
export class BucketSpaceHelper {
  private readonly accountId: string
  private readonly region: string

  constructor(config: Config) {
    this.accountId = config.accountId ?? ''
    this.region = config.region ?? ''
  }

  /** Resolves a short bucket space prefix to its full bucket name. */
  toBucketName(prefix: string): string {
    return buildFullName(prefix, this.accountId, this.region, BUCKET_SPACE_SUFFIX)
  }
}
