// Demonstrates: Read the transfer acceleration configuration of a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(
    new oss.GetBucketTransferAcceleration({ bucket: bucket() }),
  )
  console.log('transfer acceleration enabled: ' + String(result.transferAccelerationConfiguration?.enabled))
} catch (error) {
  report(error)
}
