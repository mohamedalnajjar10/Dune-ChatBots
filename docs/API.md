# دليل عقد التكامل والبث

[العقد القابل للقراءة الآلية](contracts/openapi.yaml) · [مثال بث متتابع](contracts/conversation.sse.txt)

جميع المسارات تحت /v1 على نطاق تمثيلي. تسجيل الدخول والاسترداد والخروج عبر مزود الهوية الذي سيحدده D01. لا يوجد خادم حي في هذه الحزمة. الحقول x-access تصف السياسة المطلوبة على الخادم.

- public لا يتطلب Bearer، ويُفحص Origin والنطاق والنشر. visitor رمز جلسة الزائر. staff هوية مستخدم المنصة قبل اشتراط العضوية. team موظف أو مالك بعضوية نشطة. owner مالك فقط. both يقبل مساري الزائر والفريق مع تفويض المورد والحالة في الحالتين.
- لا يضمن معرّف المسار حق الوصول. افحص العضوية وملكية المحادثة. يُشترط Idempotency-Key لكل كتابة، ونسخة المورد للتعديلات المتنافسة. الحذف المعرفي يستخدم X-Expected-Version.
- يطابق العميل رمز الاستجابة والمحتوى. تستخدم الأخطاء code وdescription وrequest_id. 401 انتهاء الهوية، 403 منع، 404 مورد غير مرئي، 409 تعارض، 410 مؤشر بث قديم، 413 حجم، 422 تحقق، 429 تقييد، 503 تعذر مؤقت. راعِ Retry-After عند توفره.
- إذا تأخر الرد بعد قبول الرسالة، يستعلم العميل عن التاريخ أو يستأنف البث. يستخدم المفتاح الأصلي لإعادة محاولة الطلب ذاته فقط. لا يوضع رمز وصول في عنوان URL.

## مثال تنفيذي للعميل
```http
POST /v1/messages HTTP/1.1
Authorization: Bearer <visitor-session>
Idempotency-Key: demo-c1-001
Content-Type: application/json

{"conversation_id":"c1","text":"متى يصل الشحن؟"}
```

```json
{"message_id":"m1","stream_url":"/v1/conversations/c1/events"}
```

استجابة 202 تعني القبول الدائم فقط. افتح البث باستخدام عميل يدعم إرسال Authorization وقراءة الأجزاء مثل fetch. اتصل بالمضيف الموثوق وحده. عند بدء اتصال دون مؤشر، اقرأ الأحداث المتاحة من البداية ضمن النافذة، أو اجلب لقطة التاريخ ثم اشترك بعد cursor_event_id. إذا كانت النافذة ناقصة استخدم 410. ترتيب الصفحات الأحدث أولًا بالصفحات ورسائل كل صفحة تصاعدية حسب seq. يمرر العميل next_cursor كما هو.

يربط reply_to كل جزء أو إكمال أو فشل بمعرّف رسالة الزائر الأصلية. يمثّل message_id على الجزء معرّف الرد، ويبقى ثابتًا حتى اكتماله. بعد الاستئناف قارن event_id بآخر حدث عالجه العميل، ثم طابق جيل المحادثة.

## دلالة الأحداث في الإصدار الأول
| الحدث | تصرف العميل |
|---|---|
| message | أدرج رسالة زائر أو موظف محفوظة حسب message_id، وادمجها مع المعاينة المحلية |
| delta | ألحق الجزء بعد رفض أي event_id مكرر أو epoch أقدم |
| completed | استبدل النص المؤقت بالرد النهائي الكامل. قد يصل مباشرة لسؤال معتمد |
| handoff | حدّث الحالة والنسخة والملكية، وامسح المسودة الآلية القديمة عند تبدل الجيل |
| failed | أوقف مؤشر الكتابة واعرض البديل وفق الرمز دون إعادة تلقائية غامضة |

أرسل نبضات SSE كتعليقات دون تغيير المؤشر. عند إعادة الاتصال استعمل آخر رقم عولج كاملًا. لا تُعد محاولة POST بسبب انغلاق GET. تُنفذ المصادقة عند الاستئناف ويُغلق البث عند سحب الإذن. لا تعني completed انتهاء صلاحية المحادثة.

## فهرس العمليات
| operationId | الطريقة والمسار | الوصول | النجاح |
|---|---|---|---|
| session | `GET /me` | staff | 200 |
| workspace | `POST /tenants` | staff | 201 |
| invite | `POST /tenants/{tenant}/invitations` | owner | 201 |
| accept | `POST /invitations/accept` | staff | 200 |
| revoke | `DELETE /tenants/{tenant}/members/{user}` | owner | 204 |
| createBot | `POST /tenants/{tenant}/bots` | owner | 201 |
| bots | `GET /tenants/{tenant}/bots` | team | 200 |
| bot | `GET /bots/{bot}` | owner | 200 |
| updateBot | `PATCH /bots/{bot}` | owner | 200 |
| verifyDomain | `POST /bots/{bot}/verify-domain` | owner | 200 |
| publish | `POST /bots/{bot}/publication` | owner | 200 |
| publicConfig | `GET /public/bots/{bot}` | public | 200 |
| visitorSession | `POST /visitor-sessions` | public | 201 |
| entries | `GET /bots/{bot}/knowledge` | owner | 200 |
| addEntry | `POST /bots/{bot}/knowledge` | owner | 201 |
| editEntry | `PUT /bots/{bot}/knowledge/{entry}` | owner | 200 |
| removeEntry | `DELETE /bots/{bot}/knowledge/{entry}` | owner | 204 |
| createConversation | `POST /conversations` | visitor | 201 |
| inbox | `GET /tenants/{tenant}/conversations` | team | 200 |
| history | `GET /conversations/{id}/messages` | both | 200 |
| send | `POST /messages` | both | 202 |
| events | `GET /conversations/{id}/events` | both | 200 |
| handoff | `POST /conversations/{id}/handoff` | visitor | 200 |
| claim | `POST /conversations/{id}/claim` | team | 200 |
| resolve | `POST /conversations/{id}/resolve` | team | 200 |
| usage | `GET /bots/{bot}/usage` | owner | 200 |
| limit | `PUT /bots/{bot}/limit` | owner | 200 |
| metrics | `GET /bots/{bot}/metrics` | owner | 200 |
| privacyRequest | `POST /tenants/{tenant}/privacy-requests` | owner | 202 |
| listInvitations | `GET /tenants/{tenant}/invitations` | owner | 200 |
| listMembers | `GET /tenants/{tenant}/members` | owner | 200 |
| listImports | `GET /bots/{bot}/imports` | owner | 200 |
| importDocument | `POST /bots/{bot}/imports` | owner | 202 |
| importStatus | `GET /bots/{bot}/imports/{job}` | owner | 200 |
| reopen | `POST /conversations/{id}/reopen` | owner | 200 |
| assign | `POST /conversations/{id}/assign` | owner | 200 |
| alerts | `GET /bots/{bot}/alerts` | owner | 200 |

## إضافات 1.0.0-rc.2

يتحقق الخادم من هوية الفريق وعضوية المالك النشطة وملكية المتجر للمساعد قبل أي قراءة أو تحقق وفي كل صفحة. يرفض الزائر والموظف ويخفي موارد المتجر الآخر. استخدم `Cache-Control: private, no-store` ولا تسجل البريد أو البحث أو رموز الدعوة أو محتوى DNS والمستندات. اربط المؤشر المعتم بالمتجر والمورد والمرشحات والترتيب. ارفض مؤشراً غير متوافق ولا تعامله كإذن.

- FR-03 • تعرض listInvitations الدعوات غير المقبولة. الافتراضي `status=PENDING`، و`EXPIRED` يقتصر على ما بقي وفق D02. تحسب الحالة بوقت الخادم. يعرض email_hint عنوانًا مقنعًا. لا تعرض بصمة الرمز أو رابط القبول. لا تؤثر القراءة في صلاحية الدعوة.
- FR-03 وFR-27 • تبقى listMembers بالحقول الأصلية افتراضيًا. يطلب المالك `include_display=true` للعضويات النشطة كي يظهر البريد عند السماح والاسم عند توفره من الهوية وفق D01 وD02. استخدم user_id عند غياب الحقول وللتعيين دائمًا. لا تمتد الإضافة إلى Member أو session.
- FR-25 • تعيد listImports حالة المهمة ولغتها ووقت إنشائها ومعرّفها فقط، دون المدخل المؤقت أو اسم الملف أو رسالة خطأ خام. تستمر importStatus لمتابعة مهمة محددة. ترتب القائمتان الجديدتان تنازليًا بوقت الإنشاء ثم المعرّف، بحد افتراضي 20 وأقصى 100. لا تقرران مدة احتفاظ.
- FR-06 وFR-28 • تجمع entries بين q وkind وlocale قبل التقسيم إلى صفحات. المرشحان اختياريان. استخدم FAQ أو NOTE وفهرس لغات المساعد وفق D11. ارفض القيم غير المعتمدة بـ422. أعد بدء الصفحات عند تغيير أي مرشح.
- FR-07 • افحص Failure.code من verifyDomain. يعني 409 DNS_PENDING انتظار ظهور السجل، و422 DNS_MISMATCH تصحيح السجل، و503 DNS_UNAVAILABLE إعادة الفحص لاحقًا مع مراعاة Retry-After. لا تعتبر كل 409 انتظار DNS. تبقى أخطاء النسخة والتكرار والتحقق العامة ممكنة. يرتبط التحدي بالمتجر والمساعد والنطاق، ولا يمنح الفشل توثيقًا أو إذنًا بالنشر. لا يتغير Bot عند النجاح من حيث الشكل.

## الانتقال من مختبر الضغط
الخادم القديم يجيب مباشرة بـ200 أو event: done. لا يصح استخدام نجاح ذلك المسار لإثبات عقد 202 ثم SSE. حدّث سيناريو العميل بحيث يسجل المؤشر قبل الإرسال ويطابق الرد بالرسالة والزمن ويختبر الاستئناف. شغّل العقد الجديد على محاكي منفصل قبل اختبار مزود حقيقي.

## عمليات الإصدار الكامل
- يرسل المالك نص المستند عبر importDocument ويحصل على 202 ومعرّف مهمة. يستعلم عبر importStatus حتى READY أو FAILED. لا تعاود الإرسال بمفتاح جديد عند انقطاع الرد.
- يعرض listMembers أعضاء المتجر للمالك. يرسل assign هوية العضو ونسخة المحادثة، ويرسل reopen النسخة. يعيد كلاهما الحالة الجديدة أو تعارضًا يتطلب تحديث القراءة.
- يحتوي Text على ar وen وadditional، وهو قاموس بمفتاح واحد هو رمز لغة D11. تُقيد قيم locale باللغات المعتمدة في الخادم، ويُرفض الرمز المخالف بـ422.
- تعيد alerts تنبيهات المساعد للمالك. استرجعها عند فتح لوحة الاستهلاك وعند تحديث الفترة. لا يملك الموظف أو الزائر صلاحية عمليات الإدارة الخاصة بالمالك.

## [Docker وبيئة التطوير](DOCKER.md)
اختبر الربط المحلي بدور dune_app. لا تغيّر العقد العام أو عنوان خادم الإنتاج من أجل عنوان قاعدة محلية.
