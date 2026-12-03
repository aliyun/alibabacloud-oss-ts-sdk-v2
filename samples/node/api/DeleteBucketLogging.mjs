// Demonstrates: Disable access logging for a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.DeleteBucketLogging({ bucket: bucket() }))
  console.log('bucket logging disabled (status ' + String(result.statusCode) + ')')
} catch (error) {
  report(error)
}
