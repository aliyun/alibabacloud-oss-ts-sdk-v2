// Demonstrates: Remove the static website configuration of a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.DeleteBucketWebsite({ bucket: bucket() }))
  console.log('website configuration deleted (status ' + String(result.statusCode) + ')')
} catch (error) {
  report(error)
}
