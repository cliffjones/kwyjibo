import { useSelector } from 'react-redux';
import { getField } from '../../helpers/get-field';
import { RootState } from '../../store';
import { Content } from '../../ui/content';
import { Icon } from '../../ui/icon';
import { Link } from '../../ui/link';
import './style.scss';

export const Footer = () => {
  const deckConfig = useSelector((state: RootState) => state.kwyjibo.deckConfig);

  const footerContent = getField(deckConfig, 'byline', ['[Cliff Jones Jr.‎](https://cliffjonesjr.com/)']);

  return (
    <footer className="footer">
      <Content text={footerContent} />
      <Link href="https://ko-fi.com/cliff" title={getField(deckConfig, 'donationMessage')}>
        <Icon name="heart" />
      </Link>

      {/* <div>
        <Icon name="alo-font-pa" />
      </div> */}
    </footer>
  );
};
