// Demonstrates: Delete all tags from a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.DeleteBucketTags({ bucket: bucket() }))
  console.log('bucket tags deleted (status ' + String(result.statusCode) + ')')
} catch (error) {
  report(error)
}
