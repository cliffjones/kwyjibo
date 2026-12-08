import { useSelector } from 'react-redux';
import { PLACEHOLDER_PATTERN } from '../../constants';
import { getField } from '../../helpers/get-field';
import { RootState } from '../../store';
import { Content } from '../../ui/content';
import { Icon } from '../../ui/icon';
import { Link } from '../../ui/link';
import './style.scss';

export const Footer = () => {
  const deckConfig = useSelector((state: RootState) => state.kwyjibo.deckConfig);

  const footerContent = getField(deckConfig, 'byline').replace(PLACEHOLDER_PATTERN, '[Cliff Jones Jr.‎](/)');

  return (
    <footer className="footer">
      <Content text={footerContent} />
      <Link href="https://ko-fi.com/cliff" title={getField(deckConfig, 'donationMessage')}>
        <Icon name="heart" />
      </Link>
    </footer>
  );
};
