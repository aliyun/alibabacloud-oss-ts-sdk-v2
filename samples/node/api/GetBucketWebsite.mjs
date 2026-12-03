// Demonstrates: Read the static website configuration of a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.GetBucketWebsite({ bucket: bucket() }))
  const configuration = result.websiteConfiguration
  console.log(
    'index: ' + String(configuration?.indexDocument?.suffix) +
      ', error: ' + String(configuration?.errorDocument?.key) +
      ', rules: ' + String(configuration?.routingRules?.routingRules?.length ?? 0),
  )
} catch (error) {
  report(error)
}
