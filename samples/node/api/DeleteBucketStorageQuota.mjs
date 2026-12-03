// Demonstrates: Remove the storage quota of a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.DeleteBucketStorageQuota({ bucket: bucket() }))
  console.log('storage quota deleted (status ' + String(result.statusCode) + ')')
} catch (error) {
  report(error)
}
