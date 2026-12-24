# تسليم Dune بعد S0

الفرع `dune-s0-core` · 23 ديسمبر 2026 · مراجعة المالك مطلوبة قبل S1. يقتصر التنفيذ على الأساس المحلي. تقدم API فحص صحة فقط. يبقى محاكي الرسائل ضمن `tests/contract` ولا يدخل بناء التطبيقات.

## نتيجة مراجعة ما قبل الدمج

نجح التحقق المحلي من الالتزام `88fff01` بعقد `1.0.0-rc.2`. يستند تسليم `dune-s1-ui:s1-preview/HANDOFF.md` عند `6dd2f73` إلى `7b49e12` ونسخة العقد السابقة. عالج `43a368a` الفجوات التالية في [العقد](contracts/openapi.yaml) وSDK. توضح [اختبارات الإدارة](../tests/contract/management.test.ts) شكل الطلبات والاستجابات باستخدام بيانات اصطناعية. يبقى التفويض الفعلي وعزل المتاجر واختبار الخدمات ضمن S1.

| المتطلب والاختبار | ما يستخدمه عميل S1 عند الربط |
|---|---|
| FR-03 / AT-03 · الدعوات | `listInvitations` للمالك ضمن المتجر. الافتراضي `PENDING` ويمكن طلب `EXPIRED`. اعرض `email_hint` المقنّع. |
| FR-03 / AT-03 · الأعضاء | اطلب `include_display=true` في `listMembers`. الحقلان `email` و`display_name` اختياريان في `TeamMember`. احتفظ بالعرض عبر `user_id` عند غيابهما. لم يتغير `Member` في الجلسة. |
| FR-25 / AT-25 · الاستيراد | استخدم `listImports` لسجل المساعد و`importStatus` للمهمة. عند `FAILED` اعرض رسالة عامة. لم يُضف الحقل المقترح `failure_code` إلى `ImportJob`، ولا يعرض السجل محتوى المستند أو أخطاء المزود. |
| FR-06 وFR-28 / AT-06 وAT-28 · المعرفة | مرّر `kind` و`locale` اختياريًا مع `q` في `entries`. تسبق التصفية التقسيم إلى صفحات. أعد بدء الصفحات عند تغيير المرشحات. |
| FR-07 / AT-07 · التحقق من النطاق | طابق الحالة ورمز `Failure.code` في `verifyDomain` معًا. انتظر عند `409 DNS_PENDING`، وصحّح السجل عند `422 DNS_MISMATCH`، وأعد الفحص لاحقًا عند `503 DNS_UNAVAILABLE`. قد يشير 409 أيضًا إلى تعارض النسخة. |

حافظت المقارنة البنيوية مع `7b49e12` على العمليات الـ35 السابقة وصلاحياتها ومعاملاتها واستجاباتها المعرّفة، مع توسيع عناصر `MemberList` عند الطلب. راجع [سياسة الصفحات والتخزين المؤقت](API.md) عند الربط. لم تُشغّل نسخة سابقة من تطبيق منشور. تبقى D01 قبل ربط الهوية وD11 قبل FR-28 وD12 قبل FR-25 وFR-29.

## إعداد نسخة مستقلة

من جذر النسخة تحقق من `git rev-parse --show-toplevel` و`git branch --show-current`. الجذر المختبر `C:\Users\Pc\Desktop\Dune-Worktrees\dune-s0-core`. لا يوجد ملف حزم في المجلد الأب. الجهاز Windows x64 مع Git 2.49.0.windows.1 وnpm 10.9.2 وNode 23.11.0 دون pnpm على PATH. اخترنا [Node 24 LTS](https://nodejs.org/en/about/previous-releases) وثبّتنا 24.24.0 في `.node-version` وpnpm 10.34.10 في `package.json`. استخدمنا Docker Engine Linux 29.9.3 وCompose 5.7.0.

إذا لم تتوافر النسخ المثبتة، نفّذ أول سطر مرة واحدة في PowerShell من الجذر بعد وجود `package.json`. طبّق سطر PATH في كل نافذة. لا تنسخ مجلد الأدوات أو الأسرار بين النسخ.

~~~powershell
npm.cmd install --prefix .dune-local/tools --no-save --no-package-lock --ignore-scripts --no-audit --no-fund --cache .dune-local/npm node-win-x64@24.24.0 pnpm@10.34.10
$env:Path = "$PWD\.dune-local\tools\node_modules\node-win-x64\bin;$PWD\.dune-local\tools\node_modules\.bin;$env:Path"
$env:DUNE_DB_PORT = '55432'
node -v
pnpm.cmd -v
pnpm.cmd install --frozen-lockfile
node scripts/db.mjs up
node scripts/db.mjs check
pnpm.cmd verify
pnpm.cmd generate
git diff --exit-code -- packages/contracts packages/sdk
~~~

على Linux استخدم Node وpnpm بالإصدارين نفسيهما و`pnpm` بدل `pnpm.cmd` و`export DUNE_DB_PORT=55432`. حزمة `node-win-x64` خاصة بويندوز. يستخدم [CI](../.github/workflows/s0.yml) سكربت القاعدة نفسه لإنشاء أسرار النسخ الجديدة. لا تستبدل ملفات مخزن قائم. راجع [دليل Docker](DOCKER.md) قبل نقل أي نسخة.

## التشغيل المحلي

نفذ كل خدمة في نافذة مستقلة من الجذر. لا حاجة إلى مفاتيح سحابية.

| الجزء | الأمر | النتيجة |
|---|---|---|
| الويب | `pnpm.cmd --filter @dune/web dev` | http://127.0.0.1:5173/ للعربية و`/en` للإنجليزية |
| الأداة | `pnpm.cmd --filter @dune/widget build` | حمّل `apps/widget/dist/widget.js` في صفحة اختبار ثم أضف `<dune-chat lang="ar"></dune-chat>` أو `lang="en"` |
| Hono على Miniflare | `pnpm.cmd --filter @dune/api dev` | `GET http://127.0.0.1:8787/health` |
| المحاكي وحده | `pnpm.cmd --filter @dune/contract dev` | `http://127.0.0.1:8788/v1` وOrigin المسموح `http://127.0.0.1:5173` |
| عامل الخلفية والقاموس | `pnpm.cmd --filter @dune/jobs build` ثم `pnpm.cmd --filter @dune/i18n build` | عامل صحة دون مستهلك طابور وقاموس ar/en |

أوقف الخوادم بـ Ctrl+C. لإعادة اختبار التخزين شغّل `node scripts/db.mjs down` ثم `node scripts/db.mjs up` ثم `node scripts/db.mjs check`. يحتفظ down بالمخزن. لا تشغّل نسختين على المنفذ نفسه. تتوقف ذاكرة المحاكي مع العملية. لا توجد ترحيلات أو موارد منشورة تتطلب رجوعًا. للرجوع عن الأساس أوقف العمليات واستخدم نسخة مستقلة من خط الأساس `26d759c` مع الاحتفاظ بمخزن التطوير وأسراره في مكانهما.

## الربط بعد المراجعة

يملك Antigravity في جولة الربط اللاحقة `apps/web` و`apps/widget` و`packages/i18n` واختباراتها. تظل المعاينة منفصلة. يملك Codex الخدمات والاعتماديات المشتركة والقفل والعقد وSDK والترحيلات والحالة. مرّر طلبات الحزم أو فروق العقد للمراجعة قبل التعديل. لا تنقل أدوات تبديل الأدوار أو بيانات التجربة. يسبق ربط الهوية حسم D01 وتحديد أصل الخدمة الفعلي وسياسة CORS.

استورد `createDuneClient` من `@dune/sdk` في التطبيقين. أسماء الدوال هي operationId في [OpenAPI](contracts/openapi.yaml). مرّر عنوانًا موثوقًا ينتهي بـ `/v1` وأنشئ عميلًا مستقلًا لكل جلسة. استخدم `params.path` و`params.query` و`params.header` و`body` بحسب الأنواع المولّدة. افحص `response.status` و`error` قبل استهلاك `data`. مثال للاستخدام عند توفر خدمة الفريق لاحقًا، ولا ينفّذ المحاكي عمليات الفريق.

~~~ts
import { createDuneClient } from '@dune/sdk'

async function loadSession(baseUrl: string, staffToken: string) {
  const api = createDuneClient(baseUrl, staffToken)
  const { response, data, error } = await api.session()
  if (response.status !== 200 || !data) throw new Error(error?.code ?? 'session_failed')
  return data
}
~~~

لتمرين الزائر محليًا راجع [الاختبار التنفيذي](../tests/contract/journey.test.ts) و[عينة البث](contracts/conversation.sse.txt).

1. استدعِ `visitorSession` بعميل دون رمز، مع `bot_id` بقيمة `local-a` أو `local-b` و`locale` بقيمة `ar` أو `en`. يرسل المتصفح Origin بنفسه. استخدم مفتاح UUID عشوائيًا مستقلًا لكل كتابة واحتفظ به فقط لإعادة الطلب نفسه. مرّر `access_token` للعميل الثاني في الذاكرة دون وضعه في URL أو السجل.
2. نفّذ `createConversation` ثم `history` واحفظ `cursor_event_id` قبل `send`. النص `FAQ` يعطي إكمالًا مباشرًا، وغيره يعطي أربعة أجزاء مصطنعة. احفظ `message_id` بعد 202. استخدم `events` مع `params: { path: { id }, header: { 'Last-Event-ID': cursor } }` و`signal`. تعيد data عند النجاح ReadableStream. مسار البث يولّده العميل على المضيف الموثوق.
3. فك ترميز UTF-8 تدريجيًا. تجاهل التعليقات والتكرارات والأجيال القديمة. احفظ آخر حدث مكتمل فقط وطابق `reply_to`. استبدل المسودة بنص completed. عند الانقطاع استأنف GET وحده. عند 410 أعد اللقطة ثم اشترك بعد مؤشرها. حد المحاكي ثمانية أحداث حديثة للاستئناف وساعة للجلسة و2000 كتابة فريدة للعملية. هذه اختيارات اختبار محلية مؤقتة.

في المحاكي، إعادة مفتاح إنشاء جلسة الزائر وحده تعيد 409. يلزم رمز الجلسة الصالح لاسترجاع الإيصال نفسه. تنتهي قناة البث بانتهاء الجلسة. احتفظ بمؤشر اللقطة الأولى عند جلب الصفحات الأقدم.

## التحقق من `88fff01` قبل الدمج

شغّلنا `git clone --no-hardlinks --single-branch --branch dune-s0-core . .dune-local/rc2` من الجذر. بدأت النسخة دون أسرار أو تبعيات مثبتة. ثبّتنا الأدوات داخلها من ذاكرة npm المحلية ثم شغّلنا `pnpm.cmd install --frozen-lockfile --offline --store-dir "$root\.pnpm-store"` حيث يشير `$root` إلى جذر مساحة S0. استُخدمت 134 حزمة مخزّنة دون تنزيل أو تغيير القفل.

| الفحص | الدليل المحلي |
|---|---|
| التحقق والبناء | تعذّر البناء المتوازي داخل عزل Windows بسبب تخصيص الذاكرة وتشغيل esbuild. نجح `pnpm.cmd verify` في الأصل والنسخة النظيفة بصلاحية محلية وبعد ضبط `$env:npm_config_workspace_concurrency='1'`. نجح فحص workerd وesbuild والفحص الساكن والأنواع وبناء ثماني حزم وتطبيقات. نجح فحص DOM بالاتجاهين والعامل و`/health` في Miniflare. لم يتكرر تحذيرا الجولة السابقة. |
| العقد وSDK | 37 عملية و29 صف تتبع و7 أحداث SSE. نجح `pnpm.cmd generate` ثم `git diff --exit-code` في النسخة النظيفة. بقيت شجرة العمل نظيفة. |
| الاختبارات | نجحت 10 من 10 دون تخطٍ، منها 4 للإدارة و6 للمحاكي. شملت 50 طلبًا متزامنًا بالمفتاح نفسه وعزل المحادثات واستئناف SSE بعد ثلاثة أجزاء والاستعادة بعد 410 وثبات الصفحات وانتهاء الجلسة أثناء البث. عاد النص بطول 2001 حرف مع مسافة طرفية بـ202 قبل الإصلاح ثم بـ422 بعده. |
| Docker | نجح `node scripts/db.mjs` بالتسلسل `up → check → down → up → check → down` على 55433. رفض PostgreSQL كلمة مرور خاطئة عبر شبكة Compose. بقيت الأصلية سليمة على 55432 ونجح `status` و`check`. في كلتيهما PostgreSQL 17.12 و`dune_app` و`restricted=1` واتصال TCP من المضيف على 127.0.0.1. حُفظ المخزنان والأسرار محليًا. |

لم نشغّل GitHub Actions المستضاف أو بيئة Linux الكاملة أو فحصًا بصريًا في متصفح حقيقي. يبقى ربط التطبيق بقاعدة البيانات ضمن S1. جميع اختبارات قبول المنتج الـ29 وبوابات الجودة الـ10 بحالة `NOT_RUN`.

## سجل التحقق السابق عند `f11f0c8`

شُغّل `git clone --no-hardlinks --single-branch --branch dune-s0-core . .dune-local/verified` من الجذر عند `f11f0c8`. بدأ المجلد دون تبعيات أو أسرار. أعدنا تثبيت الأدوات داخله ثم نفّذنا التثبيت المقفل و`pnpm verify` و`pnpm generate` و`git diff --exit-code`. انتهى التنفيذ برمز صفر وشجرة نظيفة. أُعيد بناء ثماني حزم وتطبيقات ضمن مساحة من عشرة مشاريع تشمل الجذر والاختبارات.

| المهمة | الدليل |
|---|---|
| S0-01 وS0-02 | تحققت الإصدارات أعلاه. ثبّت pnpm عدد 138 حزمة بقفل واحد دون إعادة حل أو تعديل. تجاهل Git ملفات الأسرار والمخزن المحلي. |
| S0-03 | نجح `pnpm build` ثم `pnpm smoke`. فحص jsdom التنقل بين العربية والإنجليزية وفتح وإغلاق الأداة في الاتجاهين. اختُبر health للعامل ونجح GET للخدمة في Miniflare على 127.0.0.1:2450 بمنفذ اختاره النظام. |
| S0-04 | نجح `pnpm check:contract` لعمليات OpenAPI الـ35 وصفوف FR/AT الـ29 والرسائل السبع في عينة SSE. قورنت المخرجات المولدة وبصمة المصدر. أنتج بناء العقود تعريفات TypeScript فقط بعد إصلاح ناتج JS الفارغ. |
| S0-05 | نجح `pnpm test` بأربع مجموعات HTTP دون تخطٍ. تكرار فتح المحادثة و50 إرسالًا متزامنًا أعطت رسالة واحدة. تحققت 202 و409 وFAQ وreply_to وقطع بعد الجزء الثالث ثم استئناف مطابق، و410 ثم لقطة وصفحات ثابتة، وعزل جلستين ومساعدين ورفض 401 و403 و404 و413 و422. |
| S0-06 | نجح `pnpm lint` و`pnpm typecheck` وبقية أوامر verify محليًا. يضمن ملف GitHub Actions محاولة down حتى بعد الفشل. لم تُشغّل الاستضافة أو بيئة Linux الكاملة. |
| S0-07 | نجح الاختبار النظيف عند `5b41e77` ثم عند `f11f0c8` بعد مراجعة العقود. في الجولة الأولى أوقفنا القاعدة الأصلية وشغّلنا up وcheck ثم down في النسخة النظيفة وأعدنا up وcheck للأصلية، بالتتابع على 127.0.0.1:55432. النتيجة في كلتيهما PostgreSQL 17.12 وdune_app وrestricted=1. بقيت الأصلية عاملة. حُفظ مخزن الاختبار المنفصل وأسراره محليًا. لم تتغير ملفات القاعدة بين الجولتين. |

منع عزل Windows تشغيل esbuild والوصول إلى محرك Docker، فنجحا بصلاحية التنفيذ المحلية المعتمدة. ظهر تحذير بتجاهل سكربت تثبيت workerd وتحذير Vite حول توجيه use client في React Router. نجح تشغيل Worker وبناء الواجهة وفحصها مع التحذيرين. لم يُختبر العرض بصريًا في متصفحات حقيقية أو توافق إصدار سابق. فحص PostgreSQL يجري داخل الحاوية، ولم يُربط تطبيق بقاعدة بيانات أو مزود حقيقي. لم تُشغّل اختبارات قبول المنتج أو بوابات الإصدار. يبقى اعتماد S0 بيد المالك.
