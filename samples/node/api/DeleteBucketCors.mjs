// Demonstrates: Delete all cross-origin resource sharing (CORS) rules of a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.DeleteBucketCors({ bucket: bucket() }))
  console.log('CORS rules deleted (status ' + String(result.statusCode) + ')')
} catch (error) {
  report(error)
}
