// Demonstrates: Enable transfer acceleration for a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(
    new oss.PutBucketTransferAcceleration({
      bucket: bucket(),
      transferAccelerationConfiguration: { enabled: true },
    }),
  )
  console.log('transfer acceleration set, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
