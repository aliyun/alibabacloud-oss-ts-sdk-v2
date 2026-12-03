// Demonstrates: Enable real-time access of Archive objects for a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(
    new oss.PutBucketArchiveDirectRead({
      bucket: bucket(),
      archiveDirectReadConfiguration: { enabled: true },
    }),
  )
  console.log('archive direct read set, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
