// Demonstrates: Read the storage quota and the measured usage of a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.GetBucketStorageQuota({ bucket: bucket() }))
  const quota = result.quotaConfiguration
  console.log(
    'quota: ' +
      String(quota?.storageQuota) +
      ', mode: ' +
      String(quota?.mode) +
      ', usage: ' +
      String(quota?.currentUsage),
  )
} catch (error) {
  report(error)
}
