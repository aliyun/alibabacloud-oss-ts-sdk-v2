// Demonstrates: Enable access tracking for a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(
    new oss.PutBucketAccessMonitor({
      bucket: bucket(),
      accessMonitorConfiguration: { status: 'Enabled' },
    }),
  )
  console.log('access monitor set, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
