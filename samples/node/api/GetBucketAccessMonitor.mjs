// Demonstrates: Read the access tracking status of a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.GetBucketAccessMonitor({ bucket: bucket() }))
  console.log('access monitor status: ' + String(result.accessMonitorConfiguration?.status))
} catch (error) {
  report(error)
}
