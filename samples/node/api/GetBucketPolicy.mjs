// Demonstrates: Read the policy document of a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.GetBucketPolicy({ bucket: bucket() }))
  console.log('bucket policy:')
  console.log(result.body)
} catch (error) {
  report(error)
}
