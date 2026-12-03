// Demonstrates: Read the resource group a bucket belongs to.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.GetBucketResourceGroup({ bucket: bucket() }))
  console.log('resource group: ' + String(result.bucketResourceGroupConfiguration?.resourceGroupId))
} catch (error) {
  report(error)
}
