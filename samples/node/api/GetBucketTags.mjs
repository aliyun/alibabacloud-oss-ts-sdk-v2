// Demonstrates: Read the tags of a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(new oss.GetBucketTags({ bucket: bucket() }))
  const tags = result.tagging?.tagSet?.tags ?? []
  if (tags.length === 0) {
    console.log('bucket has no tags')
  }
  for (const tag of tags) {
    console.log(String(tag.key) + '=' + String(tag.value))
  }
} catch (error) {
  report(error)
}
