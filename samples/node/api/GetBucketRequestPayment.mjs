// Demonstrates: Read the pay-by-requester configuration of a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.GetBucketRequestPayment({ bucket: bucket() }))
  console.log('payer: ' + String(result.requestPaymentConfiguration?.payer))
} catch (error) {
  report(error)
}
