// Demonstrates: Read the archive direct read configuration of a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.GetBucketArchiveDirectRead({ bucket: bucket() }))
  console.log(
    'archive direct read enabled: ' + String(result.archiveDirectReadConfiguration?.enabled),
  )
} catch (error) {
  report(error)
}
