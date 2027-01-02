# Update Log

## v6.1.0

- Browsers in an unsupported language now show English instead of Korean.

## v6.0.3

- Fixed the extension icon looking too small

## v6.0.0

- Redesigned the dashboard, video player and course pages. The previous design is still available in the settings
- Added a list ordered by due date, a week view and filters
- Added a setting to keep the dashboard in Chrome's side panel
- Partly watched videos now show how much was watched
- New tasks are marked NEW, and the toolbar icon shows how many tasks are left
- Right-click a weekly lecture to download all of its videos
- Download all materials of a course from the course page
- Download all lectures and materials of a week from the course page
- Added a setting to show lectures with no due date
- Added course notices from the last 7 days above the list
- Added a setting to hide the notice popups on the LMS main page
- Added a button on the LMS main page that shows absences per course
- Refreshing now shows its progress and can be cancelled or paused for the day
- The player window can be resized, and shows a guide when there is nothing to play
- Added a way to delete all Google Calendar events added by Dotboogi, and fixed events being added twice
- Fixed the player stopping early or skipping videos
- Fixed new courses being turned off when the semester changes

## v5.4.2

- Fixed a failed refresh being shown as complete

## v5.4.1

- Fixed only one video lecture being shown when several have the same title

## v5.4.0

- Refreshing now stops when you move to another page
- Added a setting to turn off automatic refresh

## v5.3.1

- Fixed watch badges and download buttons appearing on video lectures that are not yet published
- Improved security by restricting the player to LMS addresses only

## v5.3.0

- Show the download button on video lectures whose viewing period has ended
- Fixed Google Calendar sign-in failing in browsers other than Chrome

## v5.2.1

- Fixed the closed player window blocking clicks on the main page

## v5.2.0

- Added a download button for video lectures (saved as MP4; unencrypted videos only)
- Dashboard and player windows now open and close with a smooth fade, and no longer jump when opening
- Fixed the dashboard appearing empty after the first refresh
- Fixed some course toggles not showing and the player not opening the first time
- Due dates are now calculated in Korea time, and quiz loading failures are handled better
- The dotbugi-mcp connection success window now closes automatically after 5 seconds

## v5.1.0

- Added dotbugi-mcp connection (view your LMS to-dos from AI tools such as Claude)
- Improved security by checking where LMS links point before opening them

## v5.0.5

- Fixed autoplay end time shifting forward when advancing to the next video

## v5.0.4

- Split logs into categories (player/course/calendar/storage/general) with ZIP download support
- Added player autoplay debug logging to trace video skip/end/resume causes
- Prevent unnecessary OAuth token requests for users not signed in to Google Calendar
- Fixed last video attendance not being recorded by waiting 60 seconds for LMS progress submission

## v5.0.3

- Fixed bug where attended lectures were shown as absent on courses without the "Required time" column
- Dynamically detect attendance table columns to support both 5-column and 6-column layouts
- Fixed non-tracked course data accumulating in local storage indefinitely
- Removed unnecessary OAuth error logs for users not signed in to Google
- Include tracked course data snapshot in log downloads
- Removed unused dependencies and improved bundle splitting
- Removed auto-opening dotbugi page on extension update

## v5.0.2

- Fixed bug where courses were not auto-tracked on first install/update
- Auto-track newly added courses, auto-remove courses no longer in the list
- Fixed incorrect current week highlight on past semester courses
- Extension icon click now opens docs page based on user language setting

## v5.0.0

- Multi-language support (Korean/English/Japanese/Chinese)
- Per-course tracking selection
- Quiz submission tracking and task hiding
- Course page status badges and current week highlight
- Popover settings tab and calendar integration improvements
- VOD watch progress tracking improvements
- Auto-retry on network errors with partial failure tolerance
- Log download feature
- Automatic filtering of past semester courses

## v4.0.5

- Course page status badges and current week highlight feature
- Quiz submission tracking and task hiding feature
- Per-course tracking selection and UX improvements
- Popover settings tab and calendar integration improvements
- Multi-language (i18n) support and LMS parsing localization
