// Demonstrates: Enable access logging for a bucket, storing logs in the same bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const name = bucket()
  const result = await createClient().send(
    new oss.PutBucketLogging({
      bucket: name,
      bucketLoggingStatus: {
        loggingEnabled: { targetBucket: name, targetPrefix: 'access-logs/' },
      },
    }),
  )
  console.log('bucket logging enabled, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
