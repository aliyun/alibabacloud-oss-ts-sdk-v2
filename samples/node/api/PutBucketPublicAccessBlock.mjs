// Demonstrates: Enable or disable Block Public Access for a bucket.
import * as process from 'node:process'
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

// Pass "true" or "false"; the default enables Block Public Access.
const enabled = (process.argv[2] ?? 'true') !== 'false'

try {
  const result = await createClient().send(
    new oss.PutBucketPublicAccessBlock({
      bucket: bucket(),
      publicAccessBlockConfiguration: { blockPublicAccess: enabled },
    }),
  )
  console.log('blockPublicAccess set to ' + String(enabled) + ', requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
