// Demonstrates: Read a bucket's Block Public Access configuration.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.GetBucketPublicAccessBlock({ bucket: bucket() }))
  const config = result.publicAccessBlockConfiguration
  console.log('blockPublicAccess: ' + String(config?.blockPublicAccess))
} catch (error) {
  report(error)
}
