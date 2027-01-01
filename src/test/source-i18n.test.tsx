import { act, render, screen } from '@testing-library/react';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { describe, expect, it } from 'vitest';
import i18n from '@/features/midasbuy/i18n/config';

function TranslationProbe() {
  const { t } = useTranslation();
  return <span>{t('home')}</span>;
}

describe('Imported storefront translations', () => {
  it('provides an initialized instance that can change language', async () => {
    expect(i18n.isInitialized).toBe(true);
    await i18n.changeLanguage('en');
    const view = render(<I18nextProvider i18n={i18n}><TranslationProbe /></I18nextProvider>);
    expect(screen.getByText('Home')).toBeInTheDocument();
    await act(async () => { await i18n.changeLanguage('ur'); });
    expect(screen.queryByText('Home')).not.toBeInTheDocument();
    expect(view.container.textContent).toBe(i18n.getResource('ur', 'translation', 'home'));
    view.unmount();
    await i18n.changeLanguage('en');
  });
});