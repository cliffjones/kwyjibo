import { extractLineConfig } from '../../processing/extract-line-config';
import { renderContent } from './helpers/render-content';
import './style.scss';
import { tokenizeContent } from './helpers/tokenize-content';

export const Content = ({ text }: { text: string }) => {
  const { config, content } = extractLineConfig(text);

  // Compile a set of variant classes based on the presence of certain flags.
  let variantClasses = '';
  if (config != null) {
    Object.entries(config).forEach(([key, value]) => {
      if (value === true) {
        variantClasses = `${variantClasses} content--${key}`;
      }
    });
  }

  return <div className={`content${variantClasses}`}>{renderContent(tokenizeContent(content))}</div>;
};
