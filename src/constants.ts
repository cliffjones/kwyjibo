export const DEFAULT_PATH = 'home';
export const FILE_EXTENSION = 'k';
export const MOSAIC_PATH = 'm';
export const HELP_PATH = 'h';

export const RTL_LANGS = ['arb', 'arz', 'fa', 'he', 'lah', 'ur'];

export const PLACEHOLDER_PATTERN = '{}';
export const ALTERNATION_PATTERN = /\{([^|}]+)\|([^}]+)\}/;

export const DEFAULT_LANG = 'en';
export const LANG = {
  loadingMessage: 'Loading…',
  unableToLoadMessage: 'Unable to load {}.',
  unableToLoadPathMessage: 'Unable to load cards for this path.',
  unableToLoadPrivateDataMessage: 'Unable to load private data.',
  unableToParseJsonMessage: 'Unable to parse JSON.',
  forbiddenJsonKeyMessage: 'Forbidden key detected.',
  unableToSaveTokenMessage: 'Unable to save token data.',
  mosaicHint: 'Show your mosaic',
  streakHint: 'Your activity streak',
  mosaicHeading: 'Your Mosaic',
  sharedMosaicHeading: 'Shared Mosaic',
  mosaicShareHint: 'Copy mosaic link',
  mosaicCloseHint: 'Exit mosaic mode',
  mosaicIntro: 'Complete activities to earn tiles.',
  mosaicOptionsPrompt: 'Color options:',
  eraserMessage: 'Remove a tile',
  languageMessage: 'Choose your language',
  lightModeMessage: 'Switch to {dark|light} mode',
  helpMessage: 'How does this work?',
  helpHeading: 'Help',
  helpCloseHint: 'Exit help mode',
  help: '{start} Kwyjibo helps you study, practice, track activities, and work through to-do lists. Choose preloaded topics or enter your own cards on the setup screen, then press Start. Reveal answers and rate yourself. The highest rating completes a card, while others return for more practice. Multiple-choice answers are rated automatically. Reset starts a new session.   # Your progress  Ratings build your activity history and earn points for your mosaic. Open the mosaic to spend points on tiles, choose colors or erase tiles, and share a link to your design. The header also shows your activity streak and lets you change language or light/dark mode. Progress and preferences are saved in this browser.   # Create a deck  Type or paste K data into the custom card data box, or save the same plain text as a `.k` file. Separate items with a blank line. Put `# Topic` on a line by itself to group the following cards under that topic. Start another topic the same way. For a multi-line card, include a topic or another item separated by a blank line.   A single line is a reminder or activity:  `Drink water.`   Two lines make a flashcard: question first, answer second:  `What is H2O?  Water.`   Three or more lines make a multiple-choice card: question, correct answer, then incorrect choices. Choices are shuffled:  `What is 2 + 2?  4  3  5`   For an activity with a text response, put `{}` at the end of its second line. Any text before it labels the input:  `Walk today.  Minutes walked? {}`   If there are no blank lines, each line becomes a separate item. For compact data, use one item per line and tabs between its fields. A topic still gets its own line. A standalone HTTP or HTTPS URL can include another publicly accessible K file. Its server must permit browser access.   # Formatting  Within a card line, two spaces make a line break and three make a paragraph gap. Begin a content line with `# ` for a heading. In K data, put two spaces before the hash at the start of a card line so it is not mistaken for a topic. Backticks mark code, asterisks mark emphasis, and underscores mark highlighted text. Links use `[label](https://example.com)` and images use `![description](https://example.com/image.png)`. Start a line with `{start}`, `{end}`, `{left}`, or `{right}` to change its alignment.   # Advanced data  An optional JSON5 configuration object at the beginning can set interface text such as `title` and `intro`. Put its closing brace on its own line. Alternatively, use a JSON5 array beginning with a configuration object (`{}` if unused), followed by card objects. Each card needs `task` and may have `topic`, `type`, `solution`, or `responses`. Types are `reminder`, `question`, `input`, and `quiz`. If omitted, the app infers the type. Each response needs `text`, a rating `value` from 1 to 5, and a numeric `order`: lower orders appear first and equal orders are shuffled.   # Publish a deck  After donating on [Ko-fi](https://ko-fi.com/cliff), send your K data to [Cliff Jones Jr.](mailto:cliffjones@gmail.com) to have it added to the system. Public files can be opened by URL: a root file such as `science.k` is selected with `/k/science`. Multiple path segments can combine decks. Names may not contain dots or slashes. `h` and `m` are reserved for help and mosaic.   # Namespaces  A namespace groups files in a folder without a leading dot. For example, `/k/es` loads the shared `es/index.k` and default `es/home.k`. `/k/es:biology` loads `es/index.k` and `es/biology.k` instead. A matching root `es.k` is also tried for `/k/es`. The root `index.k`, if present, loads first for every route, and the root `home.k` supplies the home page.   # Private decks  A private filename starts with a dot, such as `.science.k` or `es/.biology.k`. The namespace folder itself is not private. Cliff can provide an authentication token for the exact route segment, producing a link such as `/k/:TOKEN/es:biology`. The browser saves the token and removes it from the displayed URL, so keep the original link for sharing. Authors may sell these links after their decks are added. Anyone with a token can use it and pass it on, so share it accordingly.',
  homeMessage: 'Refresh with no preloaded data',
  heading: 'What Do You Want to Work On Today?',
  cardsLoadedMessage: '{} {card|cards} loaded.',
  cardsRemainingMessage: '{} of {} {card|cards} remaining.',
  preloadedDataHeading: 'Preloaded cards:',
  customDataHeading: 'Custom card data:',
  customDataPlaceholder:
    '# A Topic Begins with a Hash\n\nAn isolated line is a task to complete.\n\nHow about a pair of lines?\nThe first line is a question, and the next is the answer.\nAny subsequent lines are multiple-choice distractors.',
  startButton: 'Start',
  historyHeading: 'Your Activity',
  revealButton: 'Reveal',
  resetButton: 'Reset',
  resetConfirmation: 'Really reset the cards?',
  yesButton: 'Yes',
  noButton: 'No',
  ratingPrompt: 'Got it?',
  ratingLabel1: 'No.',
  ratingLabel2: 'Not really.',
  ratingLabel3: 'Kind of.',
  ratingLabel4: 'Pretty much.',
  ratingLabel5: 'Yes!',
  ratingMessage: 'Rating applied:',
  lastRatingMessage: 'Last rating for this card:',
  noCardsMessage: 'No cards selected.',
  resultsMessage: 'You mastered {} {card|cards} with {}% accuracy over {}.',
  days: '{day|days}',
  hours: '{hour|hours}',
  minutes: '{minute|minutes}',
  seconds: '{second|seconds}',
  byline: 'By {}',
  donationMessage: 'Donate on Ko-fi',
  unableToSaveAppStateMessage: 'Unable to save app state.',
  clipboardUnavailableMessage: 'The clipboard is not available.',
  mosaicUrlCopiedMessage: 'Your mosaic URL has been copied to the clipboard.',
};
