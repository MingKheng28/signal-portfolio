'use client';

import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLocale } from '@/lib/i18n';

export function PrintButton() {
  const { t } = useLocale();
  return (
    <Button type="button" size="sm" variant="ghost" onClick={() => window.print()}>
      <Printer className="h-3.5 w-3.5" />
      {t('resume.print')}
    </Button>
  );
}
