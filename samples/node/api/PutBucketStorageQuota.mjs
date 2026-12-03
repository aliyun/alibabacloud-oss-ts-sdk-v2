// Demonstrates: Set a 10 GiB Strict storage quota on a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(
    new oss.PutBucketStorageQuota({
      bucket: bucket(),
      quotaConfiguration: { storageQuota: 10737418240, mode: 'Strict' },
    }),
  )
  console.log('storage quota set, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
