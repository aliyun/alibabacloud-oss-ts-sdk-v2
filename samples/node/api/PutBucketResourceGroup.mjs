// Demonstrates: Move a bucket into a resource group.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(
    new oss.PutBucketResourceGroup({
      bucket: bucket(),
      bucketResourceGroupConfiguration: { resourceGroupId: 'rg-xxxxxxxx' },
    }),
  )
  console.log('resource group set, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
