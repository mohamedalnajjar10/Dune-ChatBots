export const messages = {
  ar: {
    dir: 'rtl',
    title: 'محادثات المتجر',
    description: 'مساحة فريقك لمتابعة أسئلة الزوّار والرد عليها.',
    preview: 'معاينة محلية',
    chat: 'المحادثة',
    soon: 'ستتوفر المراسلة بعد ربط الخدمة.',
    close: 'إغلاق',
  },
  en: {
    dir: 'ltr',
    title: 'Store conversations',
    description: 'A shared space for your team to follow up on visitor questions.',
    preview: 'Local preview',
    chat: 'Chat',
    soon: 'Messaging will be available once the service is connected.',
    close: 'Close',
  },
} as const
export type Locale = keyof typeof messages
