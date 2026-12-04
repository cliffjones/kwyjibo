export const DEFAULT_PATH = 'home';
export const FILE_EXTENSION = 'k';
export const MOSAIC_PATH = 'm';
export const HELP_PATH = 'h';
export const SCROLL_RESTORE_THRESHOLD = 800;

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
  help:
    '{start} Kwyjibo is a flexible system to help you learn, study, track your activities, work through to-do lists… It’s really up to you.   ' +
    '# The Basics   Data in Kwyjibo is presented in the form of _cards_, and a set of cards is called a _deck_. Within each deck, cards can be grouped by _topic_. Depending on the _path_ specified in the URL, decks may be preloaded, which means their topics will be presented on the initial setup screen as a list of what to include in your _session_. When no topic is specified for a card, it gets included in that list individually.   Before beginning a session, you can pick and choose from these preloaded topics or enter your own custom card data to include. Every deck is different, but the typical pattern works like this: You are presented with a card and asked to rate how well you’ve got it taken care of. For a question, this means how well you were able to remember the answer. For a to-do item, it means how thoroughly you completed the task. The highest rating marks the card as completed and pulls it from the rotation. Cards given lower ratings return later in the session for additional practice. When you have completed all the cards, the session ends, and you can see a summary of your activity.   ' +
    '# Progress and Streaks   After you’ve completed some session activity for a given path, you should see your activity represented in a line graph on the initial setup screen. This activity data is path-specific, so if you load up a different URL, you’ll see a different graph.   Your progress is also tracked globally across paths and decks, but only minimally. Completing cards will earn you colored mosaic tiles, which you can use to create shareable artwork. You mosaic is accessible through the diamond tile icon in the top-left corner of the app.   When you’ve maintained consistent activity (never going more than 48 hours between card ratings) for more than a day, you’ll see a streak counter under your tile count in the top-left corner of the app. The longer your streak, the more tile colors will become available.   None of this data is stored anywhere besides your local device, so if you clear your browser cache, you will likely lose your progress. If you use a [private browser](https://duckduckgo.com/), you may need to exclude [CliffJonesJr.com](https://cliffjonesjr.com) from getting cleared automatically by “[fireproofing](https://duckduckgo.com/duckduckgo-help-pages/privacy/fire-tabs)” it.   ' +
    '# Creating a Deck   Type or paste deck data into the custom card data box, or save the same plain text as a `.K` file. Separate items with a blank line. Put _`# Topic`_ on a line by itself to group the following cards under that topic. Start another topic the same way. For a multi-line card, include a topic or another item separated by a blank line.   A single line is a reminder or activity:  `Drink water.`   Two lines make a flashcard: question first, answer second:  `What is H2O?  Water.`   Three or more lines make a multiple-choice card: question, correct answer, then incorrect choices. Choices are shuffled:  `What is 2 + 2?  4  3  5`   For an activity with a text response, put `{}` at the end of its second line. Any text before it labels the input:  `Walk today.  Minutes walked? {}`   If there are no blank lines, each line becomes a separate item. For compact data, use one item per line and tabs between its fields. A topic still gets its own line. A standalone URL can include another publicly accessible K file. However, the file’s server must be configured to permit remote access from [CliffJonesJr.com](https://cliffjonesjr.com).   ' +
    '# Content Formatting   Within a card line, two spaces make a line break and three make a paragraph gap. Begin a content line with `# ` for a heading. In deck data, put two spaces before the hash at the start of a card line so it is not mistaken for a topic. Backticks mark code, asterisks mark emphasis, and underscores mark highlighted text. Emphasis and highlighting can contain each other or code, but markers inside code are literal. Links use `[label](https://example.com)` and images use `![description](https://example.com/image.png)`. Start a line with `{left}` or `{right}` to change its alignment from the centered default.   ' +
    '# Configuration Data   An optional JSON5 configuration object at the beginning can set interface text such as `title` and `intro`. Put its closing brace on its own line. Alternatively, use a JSON5 array beginning with a configuration object (`{}` if unused), followed by card objects. Each card needs `task` and may have `topic`, `type`, `solution`, or `responses`. Types are `reminder`, `question`, `input`, and `quiz`. If omitted, the app infers the type. Each response needs `text`, a rating `value` from 1 to 5, and a numeric `order`: lower orders appear first and equal orders are shuffled.   ' +
    '# Publishing a Deck   If you’d like your custom card data to be accessible through an associated URL, send it as a plain-text (_`.k`_ or _`.txt`_) attachment to [Cliff Jones Jr.](mailto:cliffjones@gmail.com) so it can be uploaded into the system. This isn’t an automatic process, so please [make a donation](https://ko-fi.com/cliff) first. You’ll probably want to specify a _namespace_ (like a personal folder) to keep your decks *yours*, and you may want to flag some decks as _private_.   ' +
    '# Namespaces   Think of a namespace like a *folder* on the app’s server containing related deck *files*. Organizing decks in this way helps to prevent naming conflicts. You can also have a base _`index.k`_ file to be included for all decks in the namespace (useful for language settings) and a default _`home.k`_ file to load when no deck is specified (good for listing decks within that namespace). For example, a URL path of _`es`_ loads both _`es/index.k`_ and _`es/home.k`_, while a path of _`es:fitness`_ loads _`es/index.k`_ and _`es/fitness.k`_. Any namespaced deck in the path must begin with that namespace followed by a colon.   ' +
    '# Private Decks   On the app’s server, a `.K` file can begin with a dot to indicate that it’s private and shouldn’t be accessible without a valid matching _token_. When the app is loaded with a token code in the URL, it will be automatically moved to the browser cache, and its corresponding private file will become accessible for as long as that cache remains intact.   A leading dot should never be included in the URL path. So, for example, _`.fitness.k`_ would be loaded using the path _`fitness`_. If a public deck with the same name exists, it will be loaded *before* the private version, which will then overwrite any configuration fields they both share. Any card data in the public version will be retained and added to the private cards.   Authors may want to sell links to their private decks, but anyone possessing a full token-containing link to a private deck is free to share it with others, so this is not a perfect system. At this time, a [donation](https://ko-fi.com/cliff)-based approach is recommended.',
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
