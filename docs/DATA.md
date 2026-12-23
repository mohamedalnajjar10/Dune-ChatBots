# قاموس البيانات وقواعد الاتساق

## العلاقات
كل متجر يضم عضويات ومساعدين. لكل مساعد مصادر ومحادثات وحصص. لكل محادثة رسائل مرتبة وأحداث استئناف. تُستخدم معرّفات مبهمة. تتضمن المفاتيح الأجنبية للمورد التابع tenant_id مع معرّف الأصل لمنع الارتباط العرضي بين المتاجر.

| الكيان | الحقول الرئيسية | قيد أو فهرس |
|---|---|---|
| users | id, issuer, subject, email | فريد على issuer وsubject. لا كلمة مرور |
| tenants | id, name, timezone, state | منطقة زمنية صالحة ومراجعة تغييرها |
| memberships | tenant_id, user_id, role, revoked_at | فريد للزوج ومالك نشط دائمًا |
| invitations | tenant_id, id, email, token_digest, created_at, expires_at, accepted_at | رمز أحادي الاستخدام، تخزين البصمة فقط، لا تخرج في القائمة |
| import_jobs | tenant_id, bot_id, id, created_at, locale, status, actor_id, idempotency_key | تاريخ خاص بالمالك مرتب بوقت الإنشاء والمعرّف دون المدخل المؤقت |
| bots | tenant_id, id, name, status, version, knowledge_version, style, contact | تفرد الزوج ورقم إصدار متزايد |
| bot_domains | tenant_id, bot_id, hostname, challenge, verified_at | مطابقة مضيف دقيق وإبطال التوثيق عند تغييره |
| visitor_sessions | tenant_id, bot_id, id, origin, expires_at, revoked_at | لا يحفظ رمز قابل للاستخدام كنص صريح |
| knowledge_entries | tenant_id, bot_id, id, kind, locale, title, normalized_title, content, version | فريد للسؤال النشط داخل المساعد واللغة |
| knowledge_chunks | tenant_id, bot_id, entry_id, entry_version, ordinal, text | لا تقرأ قطعة من إصدار أقدم بعد التعديل |
| conversations | tenant_id, bot_id, id, visitor_session_id, status, assigned_to, version, epoch, updated_at | فهرس المتجر والمساعد والحالة ثم تاريخ التحديث والمعرّف تنازليًا |
| messages | tenant_id, conversation_id, id, seq, actor_id, source, text, reply_to, created_at | فريد لتسلسل المحادثة وفريد للرد النهائي الآلي على الأصل |
| stream_events | tenant_id, conversation_id, event_id, epoch, kind, payload, expires_at | فريد للحدث داخل المحادثة. لا يُستخدم تخزينًا دائمًا للنصوص |
| idempotency | tenant_id, actor_id, action, resource_scope, key, payload_digest, result_ref, expires_at | مفتاح مركب فريد. نطاق الإنشاء مرتبط بالفاعل حتى قبل وجود المورد |
| quota_buckets | tenant_id, bot_id, local_day, limit, used, reserved, version | صف لليوم والمساعد. المستهلك والمحجوز غير سالبين |
| reservations | tenant_id, message_id, bucket_day, state, provider_ref, cost_bound | حجز واحد لكل طلب توليد منطقي |
| usage_events | tenant_id, reservation_id, kind, tokens_in, tokens_out, cost, occurred_at | تسوية نهائية واحدة وقيد عكسي مستقل عند التصحيح |
| outbox وinbox_dedup | event_id, tenant_id, type, payload_ref, attempts, available_at, processed_at | فهرس جزئي لغير المعالج وتفرد event_id مع اسم المستهلك |
| audit_log وprivacy_requests | tenant_id, actor_id, operation, resource_id, state, occurred_at | آثار إدارية دون نص المحادثة أو أسرار |

## رسم العلاقات المنطقية
```text
users ──< memberships >── tenants ──< invitations
                              │
                              ├──< privacy_requests
                              └──< bots ──< bot_domains
                                    │
                                    ├──< knowledge_entries ──< knowledge_chunks
                                    ├──< quota_buckets ──< reservations ──< usage_events
                                    └──< visitor_sessions ──< conversations
                                                                  │
                                                                  ├──< messages
                                                                  └──< stream_events
```

العلامة المتفرعة تشير إلى علاقة واحد إلى متعدد. الربط بين الحجز والرسالة فريد على الرسالة الأصلية في سياق المتجر. يراجع مسؤول البيانات الفهارس فوق بيانات ممثلة قبل كتابة الترحيل.

## آلات الحالات
| الحالة | العملية المسموحة | الأثر الذري |
|---|---|---|
| DRAFT أو PAUSED | نشر بعد تحقق جديد من الشروط | PUBLISHED ورفع الإصدار |
| PUBLISHED | تعليق | PAUSED ومنع جلسات جديدة وإيقاف التوليد |
| BOT | طلب تحويل من الزائر | WAITING ورفع epoch وversion وإلغاء العمل القديم |
| WAITING | مطالبة موظف مخول بالنسخة الحالية | HUMAN وتعيين المستلم ورفع version |
| HUMAN | إبطال المستلم | WAITING وإزالة المستلم ورفع version |
| HUMAN | إغلاق من المستلم | CLOSED ورفع version |
| CLOSED | قراءة فقط للزائر | متابعة الزائر تفتح معرّفًا جديدًا |
| CLOSED | إعادة فتح موثقة من المالك بالنسخة الحالية | WAITING دون مستلم، رفع epoch وversion وحفظ السجل |
| WAITING | تعيين من المالك لعضو نشط بنفس المتجر | HUMAN مع مستلم واحد ورفع version |

النسخة version تخص تغييرات الحالة والملكية. الجيل epoch يميز الردود الآلية الصالحة. seq يرتب الرسائل المكتملة. event_id يرتب أحداث البث داخل المحادثة بما فيها الأجزاء. لا يُستبدل أي منها بالتوقيت.

## مثال لاستلام تنافسي
ينفذ بعد التحقق من العضوية ضمن معاملة تحمي من سباق إبطالها. إذا لم تعد العملية صفًا، يُفحص الإذن أولًا ثم يعاد 409 عند تعارض الحالة. يسجل حدث handoff قبل الالتزام.

```sql
UPDATE conversations
SET status = 'HUMAN', assigned_to = $1,
    version = version + 1, updated_at = now()
WHERE tenant_id = $2 AND id = $3
  AND status = 'WAITING' AND version = $4
RETURNING id, version, assigned_to;
```

## قيد الحصص
يتطلب الحجز أن يكون used + reserved + 1 أصغر من الحد أو مساويًا له. احجز كذلك تقديرًا أعلى للكلفة في ميزانية المتجر والمنصة بترتيب قفل ثابت. عند اكتمال الرد حرّر الحجز وأضف وحدة استخدام في معاملة واحدة. عند الفشل المؤكد حرّره دون وحدة. إذا كانت نتيجة المزود مجهولة، علّم الحجز للمطابقة مع فاتورة المزود وتجنب إعادة المحاولة التلقائية. حساب تكاليف المزود مستقل عن عدد الردود الناجحة.

## دورة حياة البيانات
يجب اختيار مدد مستقلة للمحادثات والأحداث ومفاتيح التكرار والنسخ الاحتياطية وسجلات التدقيق وفق D02. تُخزّن أوقات UTC ومفاتيح المنطقة الزمنية. ينفذ الحذف على المصدر والفهارس والكاش والمرفقات إن وجدت، وتُعاد تطبيق أوامر الحذف بعد أي استعادة قبل فتح الخدمة.

## تخزين وظائف الإصدار الكامل
- ترتبط import_jobs بالمتجر والمساعد وصاحب الطلب ومفتاح التكرار والحالة. انشر المصدر وحدّث نسخة المعرفة ذريًا بعد التحقق. احذف المدخل المؤقت وفق D12 حتى عند الفشل.
- سجّل إعادة الفتح والتعيين وهوية المنفّذ والنسخة داخل معاملة الانتقال مع حدث outbox. افحص العضوية داخل المعاملة.
- قيّد التنبيه بمفتاح فريد للمتجر والمساعد وفترة الحصة ونوعها. أنشئه من حدث تسوية موثوق واسمح بإعادة تسليمه دون تكرار.
- أضف ترجمة D11 إلى الترحيب والمعرفة وقواعد التطبيع قبل تفعيل شرطها. افحص الهجرة بقراءة السجلات القديمة ثم استكمل الحقول قبل فرض القيد.

## [Docker وبيئة التطوير](DOCKER.md)
استخدم dune_admin للترحيلات وdune_app للتطبيق. أنشئ الجداول والسياسات في ترحيلات قابلة للإعادة واختبرها بدور التطبيق. ملف التهيئة لا ينشئ مخطط الأعمال.
