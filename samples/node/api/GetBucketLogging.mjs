// Demonstrates: Read the access logging configuration of a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.GetBucketLogging({ bucket: bucket() }))
  const enabled = result.bucketLoggingStatus?.loggingEnabled
  if (enabled === undefined) {
    console.log('bucket logging is disabled')
  } else {
    console.log('target bucket: ' + String(enabled.targetBucket))
    console.log('target prefix: ' + String(enabled.targetPrefix))
  }
} catch (error) {
  report(error)
}
