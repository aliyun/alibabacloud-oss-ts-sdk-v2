# Agentic API Samples

One sample per agentic bucket API operation. Each takes the client setup and error reporter from
[SampleConfig.mjs](SampleConfig.mjs), which also re-exports the shared bucket and error handling
from [../SampleConfig.mjs](../SampleConfig.mjs).

`AgenticBucketClient`, on the `@alicloud/oss-v2/agentic` subpath, expands every short bucket name
to `{bucket}-{accountId}-{region}-ab-apsr` using `OSS_ACCOUNT_ID` and `OSS_REGION`. Both must be set
in addition to the credentials described in [../INDEX.md](../INDEX.md).

Every sample takes the short agentic bucket name as its first argument, defaulting to `OSS_BUCKET`.
The samples only issue the call: create the bucket first with `CreateAgenticBucket.mjs`, and remove
it afterwards with `DeleteAgenticBucket.mjs`.

## Bucket lifecycle

| Use case | File | Argument |
|---|---|---|
| Create an agentic bucket | [CreateAgenticBucket.mjs](CreateAgenticBucket.mjs) | bucket, storage class (default `Standard`), redundancy (default `LRS`) |
| Read an agentic bucket's information | [GetAgenticBucket.mjs](GetAgenticBucket.mjs) | bucket |
| Delete an agentic bucket | [DeleteAgenticBucket.mjs](DeleteAgenticBucket.mjs) | bucket |
| Enable or disable an agentic bucket | [PutAgenticBucketStatus.mjs](PutAgenticBucketStatus.mjs) | bucket, status (default `Enabled`) |
| List the account's agentic buckets | [ListAgenticBuckets.mjs](ListAgenticBuckets.mjs) | page size (default `100`) |

## Bucket spaces

| Use case | File | Argument |
|---|---|---|
| List the bucket spaces of an agentic bucket | [ListBucketSpaces.mjs](ListBucketSpaces.mjs) | bucket, prefix (optional), page size (default `100`) |

## ACL

| Use case | File | Argument |
|---|---|---|
| Set an agentic bucket's ACL | [PutAgenticBucketAcl.mjs](PutAgenticBucketAcl.mjs) | bucket, acl (default `private`) |
| Read an agentic bucket's ACL and owner | [GetAgenticBucketAcl.mjs](GetAgenticBucketAcl.mjs) | bucket |

## Encryption

| Use case | File | Argument |
|---|---|---|
| Set an agentic bucket's encryption rule | [PutAgenticBucketEncryption.mjs](PutAgenticBucketEncryption.mjs) | bucket, algorithm (default `AES256`), KMS key id (optional) |
| Read an agentic bucket's encryption rule | [GetAgenticBucketEncryption.mjs](GetAgenticBucketEncryption.mjs) | bucket |
| Delete an agentic bucket's encryption rule | [DeleteAgenticBucketEncryption.mjs](DeleteAgenticBucketEncryption.mjs) | bucket |

## Policy

| Use case | File | Argument |
|---|---|---|
| Set an agentic bucket's policy | [PutAgenticBucketPolicy.mjs](PutAgenticBucketPolicy.mjs) | bucket, policy JSON (required) |
| Read an agentic bucket's policy | [GetAgenticBucketPolicy.mjs](GetAgenticBucketPolicy.mjs) | bucket |
| Delete an agentic bucket's policy | [DeleteAgenticBucketPolicy.mjs](DeleteAgenticBucketPolicy.mjs) | bucket |

## Block Public Access

| Use case | File | Argument |
|---|---|---|
| Set an agentic bucket's Block Public Access configuration | [PutAgenticBucketPublicAccessBlock.mjs](PutAgenticBucketPublicAccessBlock.mjs) | bucket, `true` or `false` (default `true`) |
| Read an agentic bucket's Block Public Access configuration | [GetAgenticBucketPublicAccessBlock.mjs](GetAgenticBucketPublicAccessBlock.mjs) | bucket |
| Delete an agentic bucket's Block Public Access configuration | [DeleteAgenticBucketPublicAccessBlock.mjs](DeleteAgenticBucketPublicAccessBlock.mjs) | bucket |

## Versioning

| Use case | File | Argument |
|---|---|---|
| Set an agentic bucket's versioning state | [PutAgenticBucketVersioning.mjs](PutAgenticBucketVersioning.mjs) | bucket, status (default `Enabled`) |
| Read an agentic bucket's versioning state | [GetAgenticBucketVersioning.mjs](GetAgenticBucketVersioning.mjs) | bucket |

## Storage quota

| Use case | File | Argument |
|---|---|---|
| Set the default storage quota for new bucket spaces | [PutAgenticBucketStorageQuota.mjs](PutAgenticBucketStorageQuota.mjs) | bucket, bytes (default `10737418240`), mode (default `Strict`) |
| Read the default storage quota for new bucket spaces | [GetAgenticBucketStorageQuota.mjs](GetAgenticBucketStorageQuota.mjs) | bucket |
| Delete the default storage quota for new bucket spaces | [DeleteAgenticBucketStorageQuota.mjs](DeleteAgenticBucketStorageQuota.mjs) | bucket |

## Run

    export OSS_REGION=cn-hangzhou
    export OSS_ACCOUNT_ID=1234567890123456
    export OSS_ACCESS_KEY_ID=...
    export OSS_ACCESS_KEY_SECRET=...
    export OSS_BUCKET=my-agentic

    node CreateAgenticBucket.mjs
    node GetAgenticBucket.mjs
    node DeleteAgenticBucket.mjs
