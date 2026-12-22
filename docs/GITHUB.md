# مكتبة GitHub | مشاريع قريبة من Dune

**الخلاصة** ابدأ بـ Cossistant لبنية المشروع والاختبارات، وChatwoot لتجربة الدعم، وHay لاختبار التحويل أثناء الأعطال. استخدم مصادر LibreDesk وModelRiver Desk وBytedesk للمسائل المحددة أدناه.

## كيف قسنا التشابه؟
قورنت متطلبات Dune الأصلية مع ملفات من ستة مستودعات عامة في ست عائلات منتجات. وحدات المقارنة هي رحلة المستخدم والشرط الحدي وبروتوكول الاتصال. اعتُمد الفرع الافتراضي لكل مستودع في لقطة مثبتة من 2026. الروابط في أعمدة الأدلة تفتح نسخة الملف التي روجعت حتى إن تغير الفرع لاحقًا.

**لا يوجد دليل على تطابق 99% في العينة.** المقارنة مراجعة ساكنة لملفات محددة. أُدرجت إضافات النطاق وفجوات المراجع كاختبارات محلية دون نسبتها إلى مستودع خارجي.

## خريطة المشاريع
| المستودع | سبب اختياره | لقطة المراجعة |
|---|---|---|
| [Chatwoot](https://github.com/chatwoot/chatwoot) | المنتج والفريق | [2026-12-18 · d372548e](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/README.md) |
| [Cossistant](https://github.com/cossistantcom/cossistant) | أقرب مرجع تقني للمرحلة S0 | [2026-09-18 · 23b0a53e](https://github.com/cossistantcom/cossistant/blob/23b0a53e6a54aa90d111c1dfcf76b11e673cdfc9/README.md) |
| [Hay](https://github.com/hay-chat/hay-core) | دعم المتاجر وتعطّل التوليد | [2026-12-19 · a7bf7d4c](https://github.com/hay-chat/hay-core/blob/a7bf7d4c4d839872f7807db2db469db42339089c/README.md) |
| [ModelRiver Desk](https://github.com/modelriver/desk) | مثال صغير لآلة الحالات | [2026-11-09 · da4462f4](https://github.com/modelriver/desk/blob/da4462f477db9c57765ae548d1876344f73f8306/README.md) |
| [LibreDesk](https://github.com/abhinavxd/libredesk) | المعرفة وترتيب الردود | [2026-12-19 · 795002a0](https://github.com/abhinavxd/libredesk/blob/795002a02d3944f76e0c51a05045808b59efe397/README.md) |
| [Bytedesk](https://github.com/Bytedesk/bytedesk) | مرجع إضافي لفصل الوحدات | [2026-12-19 · a73ef238](https://github.com/Bytedesk/bytedesk/blob/a73ef238ce22e76e119fb33b341c70c50dea9235/README.md) |

## أول قراءة قبل S0
1. **S0-03** قارن حدود حزمة React في Cossistant. أبقِ أداة Dune قابلة للتضمين دون إلزام المتجر باستخدام React.
2. **S0-04** راجع مسارات Hono واختبارات ملكية المحادثة ثم ولّد عميل Dune من عقده المحلي فقط. لا تستبدل استجابات العقد بأمثلة مستودع آخر.
3. **S0-05** افصل إعادة إرسال POST عن إعادة اتصال GET. استخدم أحداث Dune السبعة لقطع الاتصال واستعادته واختبر رفض هوية أخرى. اختبر انقطاع المزود عند استلام الموظف باستخدام بيانات اصطناعية.
4. **S0-06** أضف اختبار عقد سلبيًا لكل مثال استفدت منه. لا ترفع حالة أي AT إلى PASS بناء على هذه المقارنة.

## دليل القراءة داخل الكود

### Chatwoot · المنتج والفريق

ابدأ من الصندوق ثم انتقل إلى التكليف والرد والإغلاق. يوضح النموذج كيف يفصل الحساب عن القناة والموظف. في Dune يملك المساعد حصة ومعرفة مستقلتين، ولا تكفي مطابقة صندوق وارد لإثبات ذلك.

[النطاقات والمظهر ومقتطف التثبيت](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/app/models/channel/web_widget.rb) · [ترجمة الأداة العربية](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/app/javascript/widget/i18n/locale/ar.json) · [الإسناد داخل قفل](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/app/services/conversations/assignment_service.rb) · [اختبارات الإسناد](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/spec/services/conversations/assignment_service_spec.rb) · [تحويل Captain ضمن Enterprise](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/enterprise/lib/captain/tools/handoff_tool.rb) · [تقارير المحادثات](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/app/controllers/api/v2/accounts/reports_controller.rb)

**تطبيق في Dune** — لا تستنتج من وجود قفل أن محاولة الاستلام الثانية ستعيد 409. أرسل طلبين بالنسخة ذاتها وافحص الفائز في AT-18.

### Cossistant · أقرب مرجع تقني للمرحلة S0

يجمع TypeScript وHono وReact وPostgreSQL في مستودع موحّد. يختلف في استعمال Bun وNext.js وWebSockets. راجع حدود الحزم وعقود المسارات دون تغيير قرار pnpm وWorkers وSSE.

[اعتماديات Hono وOpenAPI](https://github.com/cossistantcom/cossistant/blob/23b0a53e6a54aa90d111c1dfcf76b11e673cdfc9/apps/api/package.json) · [واجهة حزمة React](https://github.com/cossistantcom/cossistant/blob/23b0a53e6a54aa90d111c1dfcf76b11e673cdfc9/packages/react/src/support/index.tsx) · [اختبارات صلاحية الصندوق](https://github.com/cossistantcom/cossistant/blob/23b0a53e6a54aa90d111c1dfcf76b11e673cdfc9/apps/api/src/rest/routers/conversation-auth.test.ts) · [تكرار إنشاء المحادثة وسباق التفرد](https://github.com/cossistantcom/cossistant/blob/23b0a53e6a54aa90d111c1dfcf76b11e673cdfc9/apps/api/src/rest/routers/conversation-create.test.ts) · [واجهات المعرفة](https://github.com/cossistantcom/cossistant/blob/23b0a53e6a54aa90d111c1dfcf76b11e673cdfc9/apps/api/src/rest/routers/knowledge.ts) · [التصعيد البشري](https://github.com/cossistantcom/cossistant/blob/23b0a53e6a54aa90d111c1dfcf76b11e673cdfc9/apps/api/src/ai-pipeline/shared/actions/escalate.ts) · [اختبارات حدود الاستخدام](https://github.com/cossistantcom/cossistant/blob/23b0a53e6a54aa90d111c1dfcf76b11e673cdfc9/apps/api/src/db/queries/usage.test.ts)

**تطبيق في Dune** — اختبر إعادة إنشاء محادثة للمالك نفسه ومحاولة ربطها بمالك آخر. عدّل السيناريو لعقد Dune. نافذة الاستهلاك المتحركة ليست حدًا يوميًا بحجز ذري.

### Hay · دعم المتاجر وتعطّل التوليد

مفيد لصياغة الرد عند غياب الموظف ولحالات تعطل الذكاء الاصطناعي أثناء التحويل. يضم أداة ويب وترجمة عربية واختبارات مرتبطة بتوقيت الاستلام.

[أداة المتجر](https://github.com/hay-chat/hay-core/blob/a7bf7d4c4d839872f7807db2db469db42339089c/webchat/src/Widget.vue) · [واجهة عربية سعودية](https://github.com/hay-chat/hay-core/blob/a7bf7d4c4d839872f7807db2db469db42339089c/webchat/src/i18n/locales/ar-sa.ts) · [مسارات التحويل وخارج الدوام](https://github.com/hay-chat/hay-core/blob/a7bf7d4c4d839872f7807db2db469db42339089c/server/tests/orchestrator/handoff-paths.test.ts) · [منع رد الاستعادة بعد استلام بشري](https://github.com/hay-chat/hay-core/blob/a7bf7d4c4d839872f7807db2db469db42339089c/server/tests/services/message-recovery-handoff.test.ts) · [تذاكر التحويل](https://github.com/hay-chat/hay-core/blob/a7bf7d4c4d839872f7807db2db469db42339089c/server/services/handoff-tickets/handoff-tickets.service.ts) · [تحليل التحويلات](https://github.com/hay-chat/hay-core/blob/a7bf7d4c4d839872f7807db2db469db42339089c/dashboard/components/analytics/AnalyticsHandoffs.vue)

**تطبيق في Dune** — أوقف مزود التوليد واسمح للموظف بالاستلام قبل رد الاستعادة. يجب ألا تظهر رسالة آلية متأخرة. لا تضف رد المبالغ أو تعديل الطلبات إلى Dune.

### ModelRiver Desk · مثال صغير لآلة الحالات

يسهل تتبع المنطق بين طلب التحدث لشخص وتحرير محادثة موظف محذوف. وصف المشروع يستخدم WebSockets. بعض انتقالات الملكية فيه أكثر مرونة من مواصفة Dune.

[تمييز طلب الموظف من السؤال العادي](https://github.com/modelriver/desk/blob/da4462f477db9c57765ae548d1876344f73f8306/test/handoff.test.ts) · [فشل الذكاء وتحرير المحادثات](https://github.com/modelriver/desk/blob/da4462f477db9c57765ae548d1876344f73f8306/test/conversation-state.test.ts) · [منطق التحويل](https://github.com/modelriver/desk/blob/da4462f477db9c57765ae548d1876344f73f8306/src/lib/handoff.ts) · [مكوّن الدردشة](https://github.com/modelriver/desk/blob/da4462f477db9c57765ae548d1876344f73f8306/src/components/ChatWidget.tsx) · [إيقاف المحادثة واستئنافها](https://github.com/modelriver/desk/blob/da4462f477db9c57765ae548d1876344f73f8306/test/chat-availability.test.ts)

**تطبيق في Dune** — خذ حالة إزالة موظف لا سلوك انتزاع محادثة زميل. في Dune تُعاد إلى WAITING ويجب إعادة المطالبة بها وفق النسخة الحالية.

### LibreDesk · المعرفة وترتيب الردود

يعرض مسارًا آخر لبناء صندوق مع قاعدة معرفة ومساعد يسلّم للموظف. ركّز على اختبار مصادر الجواب وترتيب الرسائل. استخراج سؤال مقترح من محادثة يختلف عن الرد المعتمد المباشر.

[استخراج الأسئلة وإزالة التكرار](https://github.com/abhinavxd/libredesk/blob/795002a02d3944f76e0c51a05045808b59efe397/internal/aiagent/faq.go) · [مصادر الإجابة](https://github.com/abhinavxd/libredesk/blob/795002a02d3944f76e0c51a05045808b59efe397/internal/aiagent/citations.go) · [اختبارات اقتباس الدليل وسياق الرد](https://github.com/abhinavxd/libredesk/blob/795002a02d3944f76e0c51a05045808b59efe397/internal/aiagent/worker_test.go) · [تسلسل الرسائل المعلقة](https://github.com/abhinavxd/libredesk/blob/795002a02d3944f76e0c51a05045808b59efe397/internal/conversation/message_order_test.go) · [أداة الدردشة](https://github.com/abhinavxd/libredesk/blob/795002a02d3944f76e0c51a05045808b59efe397/frontend/apps/widget/src/App.vue) · [نموذج التسليم](https://github.com/abhinavxd/libredesk/blob/795002a02d3944f76e0c51a05045808b59efe397/internal/conversation/handoff_form_test.go)

**تطبيق في Dune** — اختبر أن كل مرجع يعود لمصدر منشور في المتجر الحالي. اجعل التجربة تفشل عند إعادة مصدر محذوف أو عند انقلاب ترتيب رسالتين.

### Bytedesk · مرجع إضافي لفصل الوحدات

راجع فصل الأسئلة المعتمدة عن فريق الخدمة وتحويل سلسلة التذكرة. يختلف مسار التذكرة عن جلسة بث محادثة. لا يلزم نقل بنية Java إلى مشروعنا.

[وحدة المعرفة](https://github.com/Bytedesk/bytedesk/blob/a73ef238ce22e76e119fb33b341c70c50dea9235/modules/kbase/readme.md) · [خدمة الأسئلة الشائعة](https://github.com/Bytedesk/bytedesk/blob/a73ef238ce22e76e119fb33b341c70c50dea9235/modules/kbase/src/main/java/com/bytedesk/kbase/llm_faq/FaqRestService.java) · [إدارة الموظفين](https://github.com/Bytedesk/bytedesk/blob/a73ef238ce22e76e119fb33b341c70c50dea9235/modules/service/src/main/java/com/bytedesk/service/agent/AgentRestService.java) · [خدمة تحويل سلسلة التذكرة](https://github.com/Bytedesk/bytedesk/blob/a73ef238ce22e76e119fb33b341c70c50dea9235/modules/ticket/src/main/java/com/bytedesk/ticket/thread/ThreadTransferToAgentService.java)

**تطبيق في Dune** — قارن ملكية المصدر بملكية المحادثة واختبر انتقال الحالة دون إتاحة بيانات متجر آخر. هذا مرجع ثانوي بعد S0.

## متطلبات Dune مقابل الكود المنشور
تعرّف المقارنة بأقرب مثال لكل متطلب ضمن العينة. العمود الأخير يحدد العمل المحلي المطلوب لإثبات القبول. يمكن تصفية الجدول بحسب المرحلة والمستودع في الدليل التفاعلي.

| المتطلب | أقرب دليل جزئي | ما يتحقق منه فريق Dune |
|---|---|---|
| FR-01 · هوية المشرف | [Chatwoot / استعادة الحساب](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/app/controllers/devise_overrides/passwords_controller.rb) | AT-01 · تحقق من سياسة المزود وعدم كشف وجود البريد وانتهاء الرمز. |
| FR-02 · إنشاء مساحة المتجر | [Chatwoot / إنشاء الحساب](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/app/builders/account_builder.rb) | AT-02 · تأكد من إنشاء المتجر وعضوية المالك مرة واحدة عند إعادة الطلب. |
| FR-03 · إدارة فريق الدعم | [Chatwoot / إدارة الفريق](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/app/controllers/api/v1/accounts/agents_controller.rb) | AT-03 · اختبر قبول الدعوة بهوية مطابقة وإبطال العضوية أثناء البث. |
| FR-04 · إنشاء مساعد واختياره | [Chatwoot / إدارة الصناديق](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/app/controllers/api/v1/accounts/inboxes_controller.rb) | AT-04 · اختبر فصل معرفة وحصة كل مساعد وحجب المسودة العامة. |
| FR-05 · تخصيص المظهر | [Chatwoot / لون وترحيب الأداة](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/app/models/channel/web_widget.rb) | AT-05 · تحقق من تعارض نسختين ومن الترحيب العربي والإنجليزي. |
| FR-06 · إدارة المعرفة | [Bytedesk / إدارة الأسئلة الشائعة](https://github.com/Bytedesk/bytedesk/blob/a73ef238ce22e76e119fb33b341c70c50dea9235/modules/kbase/src/main/java/com/bytedesk/kbase/llm_faq/FaqRestService.java) | AT-06 · امنع تكرار النص المطبع وأبطل نسخة الكاش عند الحذف. |
| FR-07 · التحقق والنشر | [Chatwoot / مقتطف التثبيت والنطاقات](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/app/models/channel/web_widget.rb) | AT-07 · لا يكفي إدراج النطاق. اختبر تحدي DNS ثم التعليق ومنع الجلسات. |
| FR-08 · تشغيل الأداة | [Chatwoot / تطبيق الأداة](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/app/javascript/widget/App.vue) | AT-08 · أثبت تأخير الإنشاء حتى الفتح واختبر أصلًا غير مصرح. |
| FR-09 · بدء المحادثة | [Cossistant / إنشاء محادثة مكررة](https://github.com/cossistantcom/cossistant/blob/23b0a53e6a54aa90d111c1dfcf76b11e673cdfc9/apps/api/src/rest/routers/conversation-create.test.ts) | AT-09 · اختبر إعادة المعرّف والصفحات المستقرة مع الكتابة المتزامنة. |
| FR-10 · قبول الرسائل مرة منطقية واحدة | [Cossistant / سباق التفرد في الإنشاء](https://github.com/cossistantcom/cossistant/blob/23b0a53e6a54aa90d111c1dfcf76b11e673cdfc9/apps/api/src/rest/routers/conversation-create.test.ts) | AT-10 · الدليل يخص إنشاء المحادثة. اختبر إرسال الرسالة 50 مرة، وتعارض المحتوى، وحد الحجم. |
| FR-11 · الإجابة المعتمدة | [LibreDesk / الأسئلة المعتمدة المحتملة](https://github.com/abhinavxd/libredesk/blob/795002a02d3944f76e0c51a05045808b59efe397/internal/aiagent/faq.go) | AT-11 · الدليل يعالج استخراج الأسئلة. اختبر إجابة مباشرة دون نموذج عند نفاد الحصة. |
| FR-12 · التوليد المقيد | [LibreDesk / اختبارات مصادر الإجابة](https://github.com/abhinavxd/libredesk/blob/795002a02d3944f76e0c51a05045808b59efe397/internal/aiagent/worker_test.go) | AT-12 · اختبر خلو الجواب من سعر غير موثّق ومن مصادر المستأجر الآخر. |
| FR-13 · استئناف البث | فجوة في العينة | AT-13 · لم يثبت تطابق 202 ثم GET وLast-Event-ID و410. العقد المحلي هو المرجع، واختبار الاستئناف إلزامي. |
| FR-14 · حدود الاستخدام | [Cossistant / اختبارات سقف الاستخدام](https://github.com/cossistantcom/cossistant/blob/23b0a53e6a54aa90d111c1dfcf76b11e673cdfc9/apps/api/src/db/queries/usage.test.ts) | AT-14 · نافذة مختلفة. اختبر حجز آخر وحدة بين محادثتين وتسوية واحدة وحدًا ماليًا مستقلًا. |
| FR-15 · التشغيل المتدهور | [Hay / توقف النموذج وغياب الموظف](https://github.com/hay-chat/hay-core/blob/a7bf7d4c4d839872f7807db2db469db42339089c/server/tests/orchestrator/handoff-paths.test.ts) | AT-15 · اختبر 429 والمهلة الغامضة مع استمرار FAQ والبريد دون طلب توليد مكرر. |
| FR-16 · طلب موظف | [Hay / تداخل الاستعادة مع الموظف](https://github.com/hay-chat/hay-core/blob/a7bf7d4c4d839872f7807db2db469db42339089c/server/tests/services/message-recovery-handoff.test.ts) | AT-16 · ارفض أجزاء الجيل القديم بعد الانتقال إلى WAITING. |
| FR-17 · صندوق المحادثات | [Chatwoot / بحث وتصفية الصندوق](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/app/controllers/api/v1/accounts/conversations_controller.rb) | AT-17 · قس ظهور الانتظار خلال عشر ثوانٍ وتحقق من العزل في نتائج البحث. |
| FR-18 · استلام حصري | [Chatwoot / القفل عند الإسناد](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/app/services/conversations/assignment_service.rb) | AT-18 · اختبر موظفين على نسخة واحدة. نجاح واحد وتعارض 409 للآخر. |
| FR-19 · الرد البشري | [ModelRiver Desk / ملكية المحادثة](https://github.com/modelriver/desk/blob/da4462f477db9c57765ae548d1876344f73f8306/test/conversation-state.test.ts) | AT-19 · ارفض إرسال غير المستلم وتحقق من ظهور رد بشري واحد دون خصم. |
| FR-20 · إغلاق المحادثة | [Chatwoot / تقييد الرد بعد الحل](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/app/controllers/api/v1/widget/messages_controller.rb) | AT-20 · تحقق من بقاء التاريخ وإجبار المتابعة على معرّف جديد. |
| FR-21 · لوحة النشاط | [Chatwoot / تقارير الفريق والزمن](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/app/controllers/api/v2/accounts/reports_controller.rb) | AT-21 · اختبر حدود اليوم المحلي وفصل أجزاء البث عن عدد الأجوبة. |
| FR-22 · استمرارية جلسة الويب | Dune · اختبار محلي | AT-22 · استعادة تبويب الدعم وعزل المسودة |
| FR-23 · إنهاء الجلسات | [ModelRiver Desk / تحرير محادثات موظف محذوف](https://github.com/modelriver/desk/blob/da4462f477db9c57765ae548d1876344f73f8306/test/conversation-state.test.ts) | AT-23 · أبطل جلسة نشطة وأعد المحادثة للانتظار دون فقد آخر رد. |
| FR-24 · طلبات البيانات | [Chatwoot / خدمة حذف الحساب](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/app/services/account_deletion_service.rb) | AT-24 · الدليل يخص الحذف. في Dune يجب طلب مراجعة لا حذف مباشر، مع تحقق حديث وتتبّع طلب التصدير. |
| FR-25 · استيراد المستندات | Dune · اختبار محلي | AT-25 · ارفع وثيقة صالحة مرتين بالمفتاح نفسه ثم ملفًا تالفًا وحاول قراءة المهمة من متجر ثان. |
| FR-26 · إعادة الفتح | Dune · اختبار محلي | AT-26 · أعد الفتح مرتين بنسخة واحدة ومفتاحين مختلفين وحاول بصفة موظف. |
| FR-27 · تعيين موظف | Dune · اختبار محلي | AT-27 · زامن التعيين والاستلام واختبر عضوية ملغاة وأخرى من متجر مختلف. |
| FR-28 · لغة ثالثة | Dune · اختبار محلي | AT-28 · بدّل اللغات الثلاث واختبر اتجاه العرض ونصوص الترحيب والاسترجاع ولغة غير مفعلة. |
| FR-29 · تنبيه نفاد الحصة | Dune · اختبار محلي | AT-29 · استنفد آخر وحدة بطلبين متزامنين وأعد تسليم الحدث وبدّل المتجر ثم ابدأ فترة جديدة. |

## ضوابط الاستفادة التجارية
هذه ملاحظات فرز أولي للمصادر. لا تُعدّ إذنًا بالنسخ أو رأيًا قانونيًا. لم يُستورد كود خارجي أو تُضف أي حزمة برمجية إلى Dune. قبل إعادة استخدام أي ملف تحقق من نسخته وترخيصه وتبعياته وطريقة توزيعه.

| ملف الترخيص | الملاحظة |
|---|---|
| [Chatwoot](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/LICENSE) | يفصل الملف الجذري المجلد التجاري. راجع [شروط Enterprise](https://github.com/chatwoot/chatwoot/blob/d372548ec7fdbe71ca9a31fa50513a2578a28e39/enterprise/LICENSE) قبل أي استخدام لملفات Captain. |
| [Cossistant](https://github.com/cossistantcom/cossistant/blob/23b0a53e6a54aa90d111c1dfcf76b11e673cdfc9/LICENSE) | ملف AGPL-3.0، ويطلب [README](https://github.com/cossistantcom/cossistant/blob/23b0a53e6a54aa90d111c1dfcf76b11e673cdfc9/README.md) التواصل للاستخدام التجاري. احسم شروط الاستخدام قبل تبني الكود. |
| [Hay](https://github.com/hay-chat/hay-core/blob/a7bf7d4c4d839872f7807db2db469db42339089c/LICENSE) | Hay Community License. يتناول البند 3.1 تقديم البرمجية كخدمة منافسة. ادرس السلوك فقط في Dune. |
| [ModelRiver Desk](https://github.com/modelriver/desk/blob/da4462f477db9c57765ae548d1876344f73f8306/LICENSE) | ملف MIT. احتفظ بإشعاراته عند إعادة استخدام أجزاء تخضع له. |
| [LibreDesk](https://github.com/abhinavxd/libredesk/blob/795002a02d3944f76e0c51a05045808b59efe397/LICENSE) | ملف AGPL-3.0. راجع الالتزامات حسب طريقة الدمج والتقديم. |
| [Bytedesk](https://github.com/Bytedesk/bytedesk/blob/a73ef238ce22e76e119fb33b341c70c50dea9235/LICENSE) | ملف AGPL-3.0، وتظهر إشارات BSL في [ترويسة ملف التحويل](https://github.com/Bytedesk/bytedesk/blob/a73ef238ce22e76e119fb33b341c70c50dea9235/modules/ticket/src/main/java/com/bytedesk/ticket/thread/ThreadTransferToAgentService.java) و[README](https://github.com/Bytedesk/bytedesk/blob/a73ef238ce22e76e119fb33b341c70c50dea9235/README.md). تحقق من شروط الملفات المختارة قبل إعادة الاستخدام. |

## سجل المراجعة
عند تحديث هذا الفصل، ثبّت نسخة جديدة للملفات المتغيرة وراجع الشروط مجددًا. سجّل أي تغيير في تصميم Dune بقرار منفصل. يبقى SRS وOpenAPI مرجع التنفيذ. تُراجع الفجوات الفعلية ضمن اختبارات القبول المحلية.

[تنزيل مصفوفة الربط](github-evidence.csv)
