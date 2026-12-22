# Dune | اتفاق العمل المشترك

اقرأ 00-START.md وPROJECT.md وSTATUS.md وdocs/PHASE-0.md أولًا. الهدف إصدار إنتاجي كامل للويب المتجاوب وأداة المحادثة المضمّنة وواجهة API ومعالجات الخلفية. يشمل S0–S5 وجميع المتطلبات FR-01 إلى FR-29 ومعايير NFR-01 إلى NFR-10. لا تُقبل المحاكاة بوصفها تنفيذًا حيًا. ابدأ من المرحلة المسجلة في STATUS.md. نفّذ وفق docs/TASKS.md وdocs/PRODUCTION.md. تعليمات المستخدم الأحدث هي المرجع في تحديد المهمة.
- طبّق طريقة القالب في docs/WORKFLOW.md بقدر ما يلزم. المشروع موثّق، فلا تعِد إنشاء الوثائق العامة. راجع docs/REVIEW.md للضوابط الخاصة بـDune. مسارات الملفات المذكورة في مستندات docs نسبية لذلك المجلد.
- مرجع العقد الحالي docs/contracts/openapi.yaml والأحداث docs/contracts/conversation.sse.txt. لا تنشئ مصدر حقيقة آخر. راجع docs/DECISIONS.md قبل أي افتراض. لا تعدل العقود أو ملف القفل بالتوازي.
- تحقق من مسار المشروع وأنشئ ملف الحزم داخل الجذر قبل تثبيت التبعيات. احصر الأدوات والاعتماديات داخل المشروع. لا تستخدم ملفات الحزم أو المستودعات في المجلدات الأب.
- لا تنقل المصادقة الوهمية أو تبديل الأدوار أو رموز التجربة أو العناوين التمثيلية من الواجهة إلى المنتج. لا تنشر أو تشغّل أحمالًا خارجية أو تفعّل خدمات مدفوعة أثناء S0.
- احتفظ بالمرجع البصري والدليل والأرشيف دون تعديل أثناء بناء التطبيق. حدّث STATUS.md وdocs/TASKS.md وdocs/PHASE-0.md بالأدلة الفعلية. اختبارات المنتج في docs/TRACEABILITY.csv وdocs/quality-gates.csv تبقى NOT_RUN حتى تنفيذها.

## Review guidelines
Review authorization boundaries, cache isolation, stream resumption, tenant-scoped idempotency, dependency scope and rollback. Distinguish simulated responses from implemented production functionality.

شرط الجاهزية قبل النشر نجاح 29/29 اختبار قبول و10/10 بوابات جودة على نسخة مرشحة محددة مع أدلة قابلة للإعادة، وإغلاق قرارات الإصدار والمخاطر المانعة وتوثيق الرجوع والاستعادة وتوقيع محضر الإصدار. أي نتيجة NOT_RUN أو BLOCKED أو FAIL تمنع الاعتماد.

[Docker وقاعدة التطوير](docs/DOCKER.md) · من الجذر شغّل `node scripts/db.mjs up` لبدء PostgreSQL المحلي. لا تشارك .dune-local. يبقى النشر على Workers مع قاعدة مُدارة.
