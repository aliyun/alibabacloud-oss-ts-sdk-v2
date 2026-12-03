// Demonstrates: Delete the encryption rules of a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.DeleteBucketEncryption({ bucket: bucket() }))
  console.log('bucket encryption deleted (status ' + String(result.statusCode) + ')')
} catch (error) {
  report(error)
}
