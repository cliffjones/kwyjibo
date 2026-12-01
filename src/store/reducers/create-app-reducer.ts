import { createReducer } from '@reduxjs/toolkit';
import { parseFileData } from '../../helpers/parse-file-data';
import { getNextId } from '../../utils/get-next-id';
import { reset, respond, selectTopics, setCustomData, setLightMode, startDeck } from '../actions';
import { createInitialState } from '../helpers/create-initial-state';
import { isValidRating } from '../helpers/is-valid-rating';
import { sortItems } from '../helpers/sort-items';
import type { AppState } from '../types';

// Creates a reducer for the app state, handling various actions triggered by the user.
export const createAppReducer = (initialState: AppState) => {
  return createReducer(initialState, (builder) => {
    builder
      .addCase(respond, (state, action) => {
        if (state.currentId == null || !isValidRating(action.payload.rating)) {
          return;
        }

        const currentId = state.currentId;
        const currentIndex = state.remainingIds.indexOf(currentId);
        const { rating, response } = action.payload;
        const currentItem = state.items.find(({ id }) => id === currentId);

        if (currentItem) {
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
            if (rating > 4) {
              // Remove the current task from rotation if the user reports mastery.
              currentItem.rating = 0;
            } else {
              currentItem.rating = rating;
            }
          }
        }

        state.ratingTotal += rating - 1;
        state.ratingCount++;

        const itemIsMastered = rating > 4 && currentIndex !== -1;
        const itemIsLast = currentIndex === state.remainingIds.length - 1;

        if (itemIsMastered) {
          state.remainingIds.splice(currentIndex, 1);
        }

        if (state.remainingIds.length === 0) {
          state.currentId = null;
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
          state.items = sortItems(state.items);
          state.remainingIds = state.items.filter(({ id }) => state.remainingIds.includes(id)).map(({ id }) => id);
          nextId = state.remainingIds[0];
          if (nextId === currentId && state.remainingIds.length > 1) {
            nextId = state.remainingIds[1];
          }
        }

        state.currentId = nextId;
      })

      .addCase(selectTopics, (state, action) => {
        state.selectedTopics = action.payload;
      })

      .addCase(setCustomData, (state, action) => {
        state.customData = action.payload;
      })

      .addCase(setLightMode, (state, action) => {
        state.lightMode = action.payload;
      })

      .addCase(startDeck, (state, action) => {
        const selectedItems = state.items.filter(({ topic, task }) => state.selectedTopics.includes(topic || task));
        const customDataForStart = action.payload?.customData ?? state.customData;
        const resolvedCustomDataForStart =
          action.payload?.resolvedCustomData ?? (state.resolvedCustomData || customDataForStart);
        const parsedCustomData =
          action.payload?.parsedCustomData ?? parseFileData(resolvedCustomDataForStart || customDataForStart);
        const nextState = createInitialState(
          state.sourcePath,
          state.configData,
          selectedItems,
          customDataForStart,
          state.lightMode,
          false,
          Date.now(),
          0,
          0,
          resolvedCustomDataForStart,
          parsedCustomData,
          state.history,
        );

        return nextState;
      })

      .addCase(reset.fulfilled, (state, action) => {
        const [configData, ...items] = action.payload.items;
        const nextState = createInitialState(
          action.payload.path,
          configData,
          items,
          state.customData,
          state.lightMode,
          true,
          0,
          0,
          0,
          state.resolvedCustomData,
          undefined,
          state.history,
        );

        // Keep the user's topic choices when rebuilding the loaded cards.
        nextState.selectedTopics = state.selectedTopics;
        return nextState;
      });
  });
};
