// Demonstrates: Check whether the current bucket policy allows public access.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.GetBucketPolicyStatus({ bucket: bucket() }))
  console.log('policy is public: ' + String(result.policyStatus?.isPublic))
} catch (error) {
  report(error)
}
