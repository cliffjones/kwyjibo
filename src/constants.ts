export const DEFAULT_PATH = 'home';
export const FILE_EXTENSION = 'k';
export const MOSAIC_PATH = 'm';
export const ACTIVITY_PATH = 'a';
export const HELP_PATH = 'h';
export const SCROLL_RESTORE_THRESHOLD = 800;
export const CHARS_PER_PAGE = 1000;

export const RTL_LANGS = ['arb', 'arz', 'fa', 'he', 'pnb', 'ur'];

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
    '# Creating a Deck   The initial setup screen of the app includes an optional input for custom card data, and this section will go over how that data should be formatted. First off, deck data will always be _plain text_, so details like font formatting won’t carry over if you’re copying and pasting. It’s also sensitive to small differences in whitespace like spaces, line breaks, and tab characters. You’ll have to be careful.   Basically, deck data consists of a series of _items_, which get translated by the app into cards. Each item consists of one or more _parts_. For example, a task reminder is a single part, a flashcard is two parts (question and answer), and a multiple-choice question is at least three parts (a question, a correct answer, and one or more wrong answers). The standard way to represent items and their parts is to put each part on a new line and leave a blank line between each of the items.   ## Task reminder:  `Take out the trash.`   ## Flashcard:  `What is the largest planet in the Solar System?  Jupiter`   ## Multiple-choice question:  `What beats paper?  scissors  rock  paper  glue`   ## Question with custom response:  `How fast is your heart rate?  Beats per minute: {}`   Notice the _`{}`_ at the end of this last item. These characters must be curly braces for this to work, not parentheses or square brackets. You can also add a _`default`_ value to an input marker like this to prefill it. For example, _`{default: "20"}`_. Configuration codes like this follow a loose style of [_JSON_ syntax](https://json5.org/).   Similarly, adding a configuration object with a numerical _`order`_ value to the first line of an item will affect its position in the deck. For multiple-choice response lines, you can set _`order`_ to affect choice presentation, and you can also set a numerical _`value`_ (from 1 to 5) to specify what rating should be applied when that response is chosen (allowing for partial credit or multiple correct answers).   To group items into topics, add a line like _`# Whatever`_ as its own item (with a blank line before and after). All items following this line will belong to the topic _`Whatever`_ until a new topic line beginning with _`# `_ is encountered in the data. You can also specify _`order`_ values on topic line (such as _`{order: 2} # Whatever`_) to control topic presentation order.   If there are no blank lines in the whole deck, then each line gets interpreted as a separate item, but this only works for single-part items. If you want to make use of this _compact style_ with multi-part items, you can use tab characters to separate each part while keeping each whole item on a single line. This is a convenient format if you’re copying your data from a spreadsheet and pasting it into the app. Otherwise, tab characters may be difficult to type into the text box.   ' +
    '# Content Formatting   One major restriction on the text content of your decks is that line breaks are used to separate items and their parts, so you can’t directly include them in your text content. To get around this issue, a sequence of exactly two spaces is displayed as a line break in the app, and three spaces becomes a paragraph break (leaving a little space between paragraphs).   When writing out the main content of your decks, you may want to include more than just plain text. Kwyjibo uses a very stripped-down flavor of _[Markdown](https://www.markdownguide.org/)_ syntax to allow some basic formatting and media inclusion.   ## Emphatic text:  To emphasize text with italic formatting, enclose it in asterisks:  `*emphatic text*`   ## Highlighted text:  To strongly highlight text, enclose it in underscores:  `_highlighted text_`   ## Code:  To set off a sequence of literal code, enclose it in backticks:  `\\`code text\\``   To display a backtick, asterisk, underscore, or backslash literally, put a backslash before it. For example, _`\\*`_ displays an asterisk without starting emphasis. Inside a code sequence, only a backtick can be escaped while other characters remain literal.   ## Links:  Hyperlinks use the following pattern:  `[label text](https://example.com/)`   ## Media:  Images use a very similar pattern, which also works for _[YouTube](https://www.youtube.com/)_ videos and _[SoundCloud](https://soundcloud.com/)_ tracks:  `![descriptive text](https://example.com/image.png)`  `![video title](https://www.youtube.com/watch?v=0WsWJTnVg-M)`  `![audio track title](https://soundcloud.com/adventuretimeofficial/dreams-and-smells)`   ## Lists:  Bulleted lists are formed by starting each list item with a hyphen and a space. Multi-line list items are not allowed.  `- First item`  `- Second item`  `- Third item`   If you want to include a section heading in your content (as this page uses), you can begin a line with a hash followed by a space (_`# `_); use two hashes for a secondary heading (_`## `_). However, if a heading is at the very beginning of the content, you may need to include two spaces before the hashes to keep the whole item from being mistaken for a topic.   To change the alignment of a content block from the centered default, begin with _`{left}`_ for left alignment or _`{right}`_ for right alignment. If the line already starts with a configuration object, just add to that. For example, _`{order: 5}`_ would become _`{order: 5, left}`_.   ' +
    '# Advanced Configuration   Just as a line of content can start with optional JSON-style configuration code, you can modify deck-level properties by starting with this same kind of curly-braced object (on its own line). To get comfortable with this configuration object, try setting the following properties:   - _`title`_: Optional text shown directly under “Kwyjibo.”  - _`heading`_: Heading text shown at the top of the initial setup screen. To remove it, set it to _`""`_.  - _`intro`_: Content shown on the initial setup screen.  - _`binary`_: A flag to replace card ratings with a simple “Done” button.  - _`ordered`_: A flag to preserve the ordering of topics and cards.  - _`mode`_: Controls how the deck is presented. Can be _`"shuffle"`_ (the default), _`"quiz"`_, _`"list"`_, _`"table"`_, _`"search"`_, _`"hunt"`_, _`"book"`_, or _`"game"`_.   Alternatively, the entire deck can be a JSON-style _array_ wrapped in square brackets (_`[]`_). The first item of this array can optionally be a configuration object, and the rest of the items would be card objects consisting of the following properties:   - _`task`_: The main card content. *Required.*  - _`type`_: The item type, which can usually be inferred from the other properties. Can be _`"simple"`_, _`"flash"`_, _`"choice"`_, _`"input"`_, or _`"result"`_. *Note:* `result` cards are only used on the final summary page at the end of a session.  - _`solution`_: Hidden flashcard text or a prompt for input.  - _`responses`_: An array of multiple-choice response objects.  - _`key`_: A unique identifier for the card. Used in `game` mode or for quizzes with custom `result` cards.  - _`order`_: An optional number to affect presentation order.  - _`score`_: For `result` cards only. The accuracy score (from 0 to 100) at which the card can be used.  - _`topic`_: A topic label used for grouping items.  - _`topicOrder`_: An optional number to affect topic presentation order.   When _`responses`_ is set (for multiple-choice items), each response object consists of the following properties:   - _`text`_: The response content to display. *Required.*  - _`link`_: The `key` value of the next card to display. Used in `game` mode or for quizzes with custom `result` cards.  - _`value`_: A rating number from 1 to 5 to override the inferred default.  - _`order`_: An optional number to affect presentation order.   One more trick worth mentioning is that you can include a URL on its own isolated line pointing to a publicly accessible `.K` file (such as _`https://kwyj.app/data/test.k`_). However, the file’s server must be configured to permit remote access from [Kwyjibo](https://kwyj.app) or the browser will reject it as a security violation.   ' +
    '# Publishing a Deck   If you’d like your custom card data to be accessible through an associated URL, send it as a plain-text (_`.k`_ or _`.txt`_) attachment to [Cliff Jones Jr.](mailto:cliffjones@gmail.com) so it can be uploaded into the system. This isn’t an automatic process, so please [make a donation](https://ko-fi.com/cliff) first. You’ll probably want to specify a _namespace_ (like a personal folder) to keep your decks *yours*, and you may want to flag some decks as _private_.   ' +
    '# Namespaces   Think of a namespace like a *folder* on the app’s server containing related deck *files*. Organizing decks in this way helps to prevent naming conflicts. You can also have a base _`index.k`_ file to be included for all decks in the namespace (useful for language settings) and a default _`home.k`_ file to load when no deck is specified (good for listing decks within that namespace). For example, a URL path of _`es`_ loads both _`es/index.k`_ and _`es/home.k`_, while a path of _`es:fitness`_ loads _`es/index.k`_ and _`es/fitness.k`_. Any namespaced deck in the path must begin with that namespace followed by a colon.   ' +
    '# Private Decks   On the app’s server, a `.K` file can begin with a dot to indicate that it’s private and shouldn’t be accessible without a valid matching _token_. When the app is loaded with a token code in the URL, it will be automatically moved to the browser cache, and its corresponding private file will become accessible for as long as that cache remains intact.   A leading dot should never be included in the URL path. So, for example, _`.fitness.k`_ would be loaded using the path _`fitness`_. If a public deck with the same name exists, it will be loaded *before* the private version, which will then overwrite any configuration fields they both share. Any card data in the public version will be retained and added to the private cards.   Authors may want to sell links to their private decks, but anyone possessing a full token-containing link to a private deck is free to share it with others, so this is not a perfect system. At this time, a [donation](https://ko-fi.com/cliff)-based approach is recommended.',
  navigationMessage: 'Choose a deck to load',
  homeMessage: 'Refresh with no preloaded data',
  heading: 'What Do You Want to Work On Today?',
  cardsLoadedMessage: '{} {card|cards} loaded.',
  cardsRemainingMessage: '{} of {} {card|cards} remaining.',
  preloadedDataHeading: 'Preloaded cards:',
  customDataHeading: 'Custom card data:',
  customDataPlaceholder:
    '# A Topic Begins with a Hash\n\nAn isolated line is a task to complete.\n\nHow about a pair of lines?\nThe first line is a question, and the next is the answer.\nAny subsequent lines are multiple-choice distractors.',
  searchLabel: 'Search:',
  startButton: 'Start',
  historyHeading: 'Your Activity',
  actionsLabel: 'Daily Actions',
  revealButton: 'Reveal',
  continueButton: 'Continue',
  resetButton: 'Reset',
  resetConfirmation: 'Really end this session and reset the deck?',
  yesButton: 'Yes',
  noButton: 'No',
  ratingPrompt: 'Got it?',
  ratingLabel1: 'No.',
  ratingLabel2: 'Not really.',
  ratingLabel3: 'Kind of.',
  ratingLabel4: 'Pretty much.',
  ratingLabel5: 'Yes!',
  huntRatingPrompt: 'Is this what you’re looking for?',
  binaryRatingLabel: 'Done',
  ratingMessage: 'Rating applied:',
  lastRatingMessage: 'Last rating for this card:',
  noCardsMessage: 'No cards selected.',
  resultsMessage: 'You completed {} {card|cards} with {}% accuracy over {}.',
  binaryResultsMessage: 'You completed {} {card|cards} over {}.',
  bookResultsMessage: 'You completed around {} {page|pages} over {}.',
  huntResultsMessage: 'Your hunt yielded the following results:',
  huntNoResultsMessage: 'Your hunt yielded no results.',
  days: '{day|days}',
  hours: '{hour|hours}',
  minutes: '{minute|minutes}',
  seconds: '{second|seconds}',
  closeHint: 'Close this card',
  byline: 'By {}',
  donationMessage: 'Donate on Ko-fi',
  unableToSaveAppStateMessage: 'Unable to save app state.',
  clipboardUnavailableMessage: 'The clipboard is not available.',
  mosaicUrlCopiedMessage: 'Your mosaic URL has been copied to the clipboard.',
};
