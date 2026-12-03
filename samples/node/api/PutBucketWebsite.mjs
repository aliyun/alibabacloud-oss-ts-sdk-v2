// Demonstrates: Configure a bucket to serve a static website.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(
    new oss.PutBucketWebsite({
      bucket: bucket(),
      websiteConfiguration: {
        indexDocument: { suffix: 'index.html', supportSubDir: true, type: 0 },
        errorDocument: { key: 'error.html', httpStatus: 404 },
        routingRules: {
          routingRules: [
            {
              ruleNumber: 1,
              condition: { keyPrefixEquals: 'images/' },
              redirect: {
                redirectType: 'Mirror',
                mirrorURL: 'http://example.com/',
              },
            },
          ],
        },
      },
    }),
  )
  console.log('website configuration set, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
