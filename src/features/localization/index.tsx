import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { DEFAULT_LANG } from '../../constants';
import { getField } from '../../helpers/get-field';
import type { RootState } from '../../store';
import { Selector } from '../../ui/selector';
import { LANGUAGES } from './constants';

export const Localization = () => {
  const navigate = useNavigate();

  const deckConfig = useSelector((state: RootState) => state.kwyjibo.deckConfig);
  const currentLanguage = deckConfig.language ?? DEFAULT_LANG;
  const languages = LANGUAGES.some(({ code }) => code === currentLanguage)
    ? LANGUAGES
    : [{ code: currentLanguage, name: currentLanguage }, ...LANGUAGES];

  return (
    <Selector
      icon="globe"
      title={getField(deckConfig, 'languageMessage')}
      onChange={({ currentTarget }) => navigate(currentTarget.value === DEFAULT_LANG ? '/' : `/${currentTarget.value}`)}
      value={currentLanguage}
    >
      {languages.map(({ code, name }) => (
        <option key={code} value={code}>
          {name}
        </option>
      ))}
    </Selector>
  );
};
