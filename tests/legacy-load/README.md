# Dune | مختبر تاريخي، خارج تحقق S0

هذه ملفات الاختبار القديمة على المنفذ 18723 ونتائج Smoke لمحاكي POST يعيد 200 وحدث done. لا تقيس تنفيذ Dune ولا تتصل بخدمته. لا تعدّل هذه السجلات لتبدو كاختبارات للنسخة الجديدة. يوضع اختبار 202 ومسار GET للأحداث في tests/contract أثناء S0.

# Chat load lab
Requires Node.js and k6. Tested with k6 v2.4.0 on Windows.
https://github.com/grafana/k6/releases/tag/v2.4.0
https://github.com/nodejs/node/releases

Open two terminals in the extracted folder.
1. node mock.mjs
2. k6 run -e MODE=faq chat.js
   k6 run -e MODE=asset chat.js
   k6 run -e MODE=stream chat.js
   k6 run -e MODE=faq -e PROFILE=stress chat.js
   k6 run -e MODE=stream -e PROFILE=spike chat.js
   k6 run -e MODE=faq -e PROFILE=soak chat.js

Stop the local server with Ctrl+C. Only smoke tests were run. See the three text logs.
The loopback server is a fixture, with no DB, cache, authentication, real inference or deduplication.
Stream sends a first chunk after 200 ms and completes after 1000 ms. k6 checks completion, not TTFT.
Use the browser to measure time to first visible text. A slow stream can exhaust the configured VUs.
Use only authorized isolated staging with a fake AI provider and test identities.
Example: k6 run -e BASE=https://staging.example.org -e STAGING=yes -e MODE=faq chat.js
Adapt conversation IDs, optional TOKEN environment variable, and content checks first.
The sample uses a synthetic conversation per VU, not a realistic session distribution.
Never include real customer data or production credentials. Run distinct modes separately.
