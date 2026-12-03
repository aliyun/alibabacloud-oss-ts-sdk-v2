// Demonstrates: Enable pay-by-requester for a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(
    new oss.PutBucketRequestPayment({
      bucket: bucket(),
      requestPaymentConfiguration: { payer: 'Requester' },
    }),
  )
  console.log('request payment set, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
