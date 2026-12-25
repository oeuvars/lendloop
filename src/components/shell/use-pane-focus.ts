"use client";

import { useOpened } from "./use-opened-id";

/**
 * Moves the focus to one of the two panes of the `SplitPane` above, for an action that takes away what it
 * was given on. Call either function in a handler or in an effect. Both stay the same from render to
 * render, so an effect can name them in its dependencies. Neither does anything while its pane is off the
 * screen, in a section the person has left or on the side a phone hides.
 *
 * An open dialog keeps the focus to itself, so a call waits until the dialog has closed. After an
 * `await`, first see whether the person is still on the page, because all pages of a section share the two
 * panes.
 *
 * `focusOpenedPane()` is for when the person stays with the opened thing, for example after they approve
 * a request. The opened pane takes the focus and shows from its top. A wide window scrolls the pane for
 * that, and a phone the window.
 *
 * `focusListLink({ to })` is for when they go back to the list, or on to another of its rows. The first
 * link in the list pane whose `href` is exactly `to` takes the focus, and a row out of sight scrolls into
 * view. The control beside the title is such a link too. When there is none, the list itself takes the
 * focus.
 */
export function usePaneFocus() {
	const { focusOpenedPane, focusListLink } = useOpened();

	return { focusOpenedPane, focusListLink };
}
