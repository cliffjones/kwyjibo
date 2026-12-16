import { createReducer } from '@reduxjs/toolkit';
import { DECK_MODES, ITEM_TYPES } from '../../helpers/constants';
import { parseFileData } from '../../helpers/parse-file-data';
import { getNextId } from '../../utils/get-next-id';
import { reset, respond, selectTopics, setCustomData, setScrollPosition, startDeck } from '../actions';
import { createInitialState } from '../helpers/create-initial-state';
import { createResetState } from '../helpers/create-reset-state';
import { getTopicKey, getTopicKeys } from '../helpers/get-topic-key';
import { isValidRating } from '../helpers/is-valid-rating';
import { sortItems } from '../helpers/sort-items';
import { sortItemsByOrder } from '../helpers/sort-items-by-order';
import { countTextCharacters } from '../../utils/count-text-characters';
import type { AppState } from '../types';

// Creates a reducer for the app state, handling various actions triggered by the user.
export const createAppReducer = (initialState: AppState) => {
  return createReducer(initialState, (builder) => {
    builder
      .addCase(respond, (state, action) => {
        const itemId = action.payload.itemId ?? state.currentId;
        if (itemId == null || !isValidRating(action.payload.rating)) {
          return;
        }

        const currentId = itemId;
        const currentIndex = state.remainingIds.indexOf(currentId);
        const { rating, response, link } = action.payload;
        const currentItem = state.items.find(({ id }) => id === currentId);

        if (link) {
          state.responseLinkCounts ??= {};
          state.responseLinkCounts[link] = (state.responseLinkCounts[link] ?? 0) + 1;
        }

        if (currentItem && state.deckConfig.mode !== DECK_MODES.book && state.deckConfig.mode !== DECK_MODES.game) {
          state.history.push({
            time: Date.now(),
            type: currentItem.type,
            topic: currentItem.topic,
            task: currentItem.task,
            ...(response === undefined ? {} : { response }),
            rating,
          });
        }

        if (currentIndex !== -1) {
          if (currentItem) {
            if (rating > 4 && state.deckConfig.mode !== DECK_MODES.hunt) {
              // Remove the current task from rotation if the user reports mastery.
              currentItem.rating = 0;
            } else {
              currentItem.rating = rating;
            }
          }
        }

        state.ratingTotal += rating - 1;
        state.ratingCount++;

        const isGameChoice =
          state.deckConfig.mode === DECK_MODES.game &&
          currentItem?.type === ITEM_TYPES.choice &&
          currentItem.responses.length > 0;
        if (
          state.deckConfig.mode === DECK_MODES.game &&
          currentItem &&
          currentId === state.currentId &&
          currentIndex !== -1 &&
          !isGameChoice &&
          rating === 5
        ) {
          state.completedCharCount = (state.completedCharCount ?? 0) + countTextCharacters(currentItem.task);
          state.remainingIds = [];
          state.currentId = null;
          return;
        }

        const itemIsMastered =
          currentIndex !== -1 &&
          !isGameChoice &&
          (
            state.deckConfig.mode === DECK_MODES.hunt
              ? rating === 1
              : rating > 4 || state.deckConfig.mode === DECK_MODES.quiz
          );
        const itemIsLast = currentIndex === state.remainingIds.length - 1;

        if (itemIsMastered) {
          state.remainingIds.splice(currentIndex, 1);
          state.completedCharCount =
            (state.completedCharCount ?? 0) + (currentItem ? countTextCharacters(currentItem.task) : 0);
        }

        if (
          state.deckConfig.mode === DECK_MODES.hunt &&
          state.remainingIds.every((id) => state.items.find(({ id: itemId }) => itemId === id)?.rating === 5)
        ) {
          state.remainingIds = [];
          state.currentId = null;
          return;
        }

        if (state.remainingIds.length === 0) {
          state.currentId = null;
          return;
        }

        if (link) {
          const linkedItem = state.items.find(
            (candidate) => state.remainingIds.includes(candidate.id) && candidate.key === link,
          );
          if (linkedItem) {
            state.currentId = linkedItem.id;
            return;
          }
          if (state.deckConfig.mode === DECK_MODES.game) {
            state.remainingIds = [];
            state.currentId = null;
            return;
          }
        }

        if (state.deckConfig.mode === DECK_MODES.list || state.deckConfig.mode === DECK_MODES.book) {
          if (itemIsMastered && itemId === state.currentId) {
            state.currentId = state.remainingIds[currentIndex] ?? state.remainingIds[0];
          }
          return;
        }

        if (itemId !== state.currentId) {
          return;
        }

        let nextId: number | null = null;

        if (itemIsMastered && !itemIsLast) {
          // Once the current item is removed, continue with the next item, which now has that same index.
          nextId = state.remainingIds[currentIndex] ?? state.remainingIds[0];
        } else {
          nextId = getNextId(state.remainingIds, currentId);
        }

        // If we hit the end of the list, re-sort and start with first or second item.
        if (itemIsLast || nextId == null) {
          if (state.deckConfig.mode !== DECK_MODES.game) {
            state.items =
              state.deckConfig.mode === DECK_MODES.shuffle || state.deckConfig.mode === DECK_MODES.quiz
                ? sortItems(state.items)
                : sortItemsByOrder(state.items);
            state.remainingIds = state.items.filter(({ id }) => state.remainingIds.includes(id)).map(({ id }) => id);
          }
          nextId = state.remainingIds[0];
          if (nextId === currentId && state.remainingIds.length > 1) {
            nextId = state.remainingIds[1];
          }
        }

        state.currentId = nextId;
      })

      .addCase(selectTopics, (state, action) => {
        state.selectedTopics = state.deckConfig.locked ? getTopicKeys(state.items) : action.payload;
      })

      .addCase(setCustomData, (state, action) => {
        state.customData = action.payload;
      })

      .addCase(setScrollPosition, (state, action) => {
        const { path, percentage } = action.payload;
        if (!Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
          return;
        }
        state.scrollPositions[path] = percentage;
      })

      .addCase(startDeck, (state, action) => {
        const selectedItems = state.deckConfig.locked
          ? state.items
          : state.items.filter((item) => state.selectedTopics.includes(getTopicKey(item)));
        const customDataForStart = action.payload?.customData ?? state.customData;
        const resolvedCustomDataForStart =
          action.payload?.resolvedCustomData ?? (state.resolvedCustomData || customDataForStart);
        const parsedCustomData =
          action.payload?.parsedCustomData ?? parseFileData(resolvedCustomDataForStart || customDataForStart);
        const nextState = createInitialState(
          state.sourcePath,
          state.deckConfig,
          [...selectedItems, ...(state.resultItems ?? [])],
          customDataForStart,
          false,
          Date.now(),
          0,
          0,
          resolvedCustomDataForStart,
          parsedCustomData,
          state.history,
          state.deckConfig.mode === DECK_MODES.game,
        );

        nextState.scrollPositions = state.scrollPositions;
        return nextState;
      })

      .addCase(reset.fulfilled, (state, action) => {
        return createResetState(state, action.payload.path, action.payload.items);
      });
  });
};
