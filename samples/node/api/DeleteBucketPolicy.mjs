// Demonstrates: Delete the policy attached to a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.DeleteBucketPolicy({ bucket: bucket() }))
  console.log('bucket policy deleted (status ' + String(result.statusCode) + ')')
} catch (error) {
  report(error)
}
