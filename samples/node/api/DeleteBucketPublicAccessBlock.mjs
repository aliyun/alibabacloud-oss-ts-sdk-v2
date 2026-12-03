// Demonstrates: Delete a bucket's Block Public Access configuration.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.DeleteBucketPublicAccessBlock({ bucket: bucket() }))
  console.log('block public access configuration deleted (status ' + String(result.statusCode) + ')')
} catch (error) {
  report(error)
}
