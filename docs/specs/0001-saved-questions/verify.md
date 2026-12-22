# Saved questions verification

Checked on 2026-12-21 with Chromium and a temporary MongoDB database. These checks describe the behavior tested in the app. There is no separate feature spec.

## Setup for a repeat run

You can run `npm run dev` with an isolated test database. The app uses the database name `devflow`. If you use a different port, `NEXT_PUBLIC_API_BASE_URL` should point to the same server under `/api`.

The test account saved three questions by a second user, in the order below. The second user saved a fourth question that the test account did not save. One additional save in the test account pointed to a deleted question.

1. **First question about C++** has the word `Needle` only in its body, four votes and one answer.
2. **Second question about rendering** has twelve votes and no answers.
3. **Third question with [brackets]** has two votes and no answers.

## Browser checks

You can repeat these checks in order. Saving the first question again changes its position in the list.

* [x] **Access.** Opening `/collection` while signed out redirects to `/sign-in`. The server returned 307 and the browser displayed the sign in form.
* [x] **Ownership and pagination.** After signing in, `/collection?pageSize=2` shows the third and second questions. Next shows only the first question and a Previous link. Neither the other user's save nor the deleted question appears.
* [x] **Search.** Starting on page two, searching for `NEEDLE` returns to the first page and finds the first question. Searching for `C++` finds the same title. Searching for `[` finds only the third question.
* [x] **No matches.** Searching for `missing` shows “No saved questions found”. Clearing the search restores the first two results.
* [x] **Sorting.** With `/collection?pageSize=1`, adding `&filter=oldest` shows the first save. Using `mostvoted` shows the second question. Using `mostanswered` shows the first question.
* [x] **Layout.** The question cards, search field and page controls fit at desktop width (1280 pixels) and phone width (390 pixels).
* [x] **Answers.** The first question shows one answer and the expected answer text.
* [x] **Remove and save.** Selecting the filled star removes the first question from `/collection?query=needle`. Selecting it again restores the question. Both requests returned 200 and the icon changed each time.
* [x] **View count.** A browser visit raised the first question's MongoDB `views` value from 6 to 7. Removing and restoring the save left it at 7. You can compare the value before and after with `db.questions.findOne({ _id: ObjectId("<question id>") }, { views: 1 })`.
* [x] **Separate accounts.** On the production server, the second user saw only the fourth question. The first account saw only its three saved questions.
* [x] **Empty collection.** A third account with no saves saw “No saved questions yet”. The Browse questions link opened the home page.

## Commands

* [x] `npm run lint` finished with no warnings or errors.
* [x] `npx tsc --noEmit --incremental false` finished with no type errors.
* [x] `git diff --check` reported no whitespace errors.
* [x] `npm run build -- --webpack` completed all 17 static page generation steps. The production server started with `npm run start -- --hostname 127.0.0.1 --port 3198`.
