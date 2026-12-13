export type LineConfig = {
  left?: boolean;
  right?: boolean;
  start?: boolean;
  end?: boolean;
  order?: number;
  key?: string;
  default?: string;
  type?: string;
  score?: number;
};

type TextToken = {
  type: 'text';
  text: string;
};

type FormattedToken = {
  type: 'code' | 'em' | 'strong';
  text: string;
};

type ListItemToken = {
  type: 'list-item';
  text: string;
};

type HeadingToken = {
  type: 'heading';
  text: string;
  level?: 3 | 4;
};

type ImageToken = {
  type: 'image';
  text: string;
  url: string;
};

type LinkToken = {
  type: 'link';
  text: string;
  url: string;
  title?: string;
  image?: Omit<ImageToken, 'type'>;
};

export type InlineToken = TextToken | FormattedToken | ImageToken | LinkToken;
export type ContentToken = TextToken | ListItemToken | HeadingToken;

export type InlineMatch = {
  token: InlineToken;
  length: number;
};
