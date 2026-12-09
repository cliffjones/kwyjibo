export type DeckConfig = {
  language?: string;
  languageMessage?: string;
  lightModeMessage?: string;
  helpMessage?: string;
  helpHeading?: string;
  helpCloseHint?: string;
  help?: string;
  homeMessage?: string;
  mosaicHint?: string;
  streakHint?: string;
  mosaicHeading?: string;
  sharedMosaicHeading?: string;
  mosaicShareHint?: string;
  mosaicCloseHint?: string;
  mosaicIntro?: string;
  mosaicOptionsPrompt?: string;
  eraserMessage?: string;
  title?: string;
  heading?: string;
  cardsLoadedMessage?: string;
  cardsRemainingMessage?: string;
  intro?: string;
  preloadedDataHeading?: string;
  customDataHeading?: string;
  customDataPlaceholder?: string;
  searchLabel?: string;
  startButton?: string;
  historyHeading?: string;
  revealButton?: string;
  continueButton?: string;
  resetButton?: string;
  resetConfirmation?: string;
  yesButton?: string;
  noButton?: string;
  ratingPrompt?: string;
  ratingLabel1?: string;
  ratingLabel2?: string;
  ratingLabel3?: string;
  ratingLabel4?: string;
  ratingLabel5?: string;
  binaryRatingLabel?: string;
  ratingMessage?: string;
  lastRatingMessage?: string;
  seconds?: string;
  minutes?: string;
  hours?: string;
  days?: string;
  noCardsMessage?: string;
  resultsMessage?: string;
  binaryResultsMessage?: string;
  byline?: string;
  donationMessage?: string;
  unableToSaveAppStateMessage?: string;
  clipboardUnavailableMessage?: string;
  mosaicUrlCopiedMessage?: string;
  mode?: string;
  binary?: boolean;
  ordered?: boolean;
  locked?: boolean;
};

export type ResponseData = {
  text: string;
  value: number;
  order: number;
};

export type TaskData = {
  task: string;
  topic?: string;
  topicOrder?: number;
  type?: string;
  solution?: string;
  responses?: ResponseData[];
  order?: number;
};

export type TaskItem = {
  id: number;
  type: string;
  topic: string;
  topicOrder?: number;
  task: string;
  solution: string;
  responses: ResponseData[];
  order?: number;
  rating: number;
  default?: string;
};

export type HistoryItem = {
  time: number;
  type: string;
  topic: string;
  task: string;
  response?: string;
  rating: number;
};
