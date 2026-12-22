# Dune

منصة دعم متعددة المتاجر للويب المتجاوب مع أداة مضمّنة. **الهدف تنفيذ S0–S5 كاملة، والبداية S0**. التطبيق الحي لم يُبنَ بعد.

| أريد | افتح |
|---|---|
| استعراض المشروع | [بداية Dune](00-START.html) · [الدليل التفاعلي](Dune-Guide.html) |
| تجربة الشاشات | [النموذج الثنائي اللغة](docs/assets/Dune.html) · [حاسبة السعة](docs/assets/Dune-capacity.html) |
| تكليف الوكيل | [رسالة البدء](00-START.md) · [اتفاق العمل](AGENTS.md) · [الحالة](STATUS.md) |
| الإنتاج الكامل | [خطة الإنجاز والتوازي](docs/PRODUCTION.md) · [اعتماد الإصدار](docs/RELEASE.md) |
| التطوير المتوازي | [دليل Orca](docs/ORCA-S0-S1.md) · [صفحة البرومبتات المحلية](ORCA-S0-S1.html) |
| بدء التنفيذ | [المرحلة صفر](docs/PHASE-0.md) · [المهام](docs/TASKS.md) |
| دراسة مشاريع مشابهة | [مكتبة GitHub](Dune-Guide.html#GITHUB) · [دليل الكود](docs/GITHUB.md) · [مصفوفة الأدلة](docs/github-evidence.csv) |
| فهم النطاق | [فهرس التوثيق](docs/README.md) · [PRD](docs/PRD.md) · [SRS](docs/SRS.md) |
| دمج التطبيقات | [API](docs/API.md) · [OpenAPI](docs/contracts/openapi.yaml) · [SSE](docs/contracts/conversation.sse.txt) |
| المراجعة | [اختبارات القبول](docs/TESTS.md) · [قرارات معلقة](docs/DECISIONS.md) |
| مراجعة الأمثلة المبكرة | [المختبر القديم](tests/legacy-load/README.md) · [الأرشيف](archive/README.md) |

مصدر التعديل هو docs وملفات إدارة المشروع في الجذر. Dune-Guide.html لقطة مستقلة وقت التجهيز. ملفات القالب العامة خُصصت للمنتج. لا تستبدلها بملفات الأرشيف. لا حاجة إلى خادم لفتح العرض.

[Docker وقاعدة التطوير](docs/DOCKER.md) · من الجذر شغّل `node scripts/db.mjs up` لبدء PostgreSQL المحلي. لا تشارك .dune-local. يبقى النشر على Workers مع قاعدة مُدارة.
