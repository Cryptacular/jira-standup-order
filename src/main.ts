import App from "./App.svelte";

const isDev = import.meta.env.DEV;
let hasInitialised = false;

const isOnJiraBoard = (): boolean => {
  const regex = new RegExp(
    /^\/jira\/software\/(?:c\/)?projects\/\w+\/boards\/\d+\/?$/
  );
  return regex.test(window.location.pathname);
};

// The refreshed Jira UI has no stable test id on the filter bar itself, so find
// the closest ancestor shared by the search field and the assignee filter. Its
// parent is the wrapping flex row that also holds the Custom filters, Clear
// filters and Group buttons, so mounting there puts us after those buttons.
const getNewFilterBar = (): Element | null => {
  const search = document.querySelector(
    "[data-testid='filter-refinement.ui.search-field-container']"
  );
  const assignee = document.querySelector(
    "[data-testid='filters.ui.filters.assignee.stateless.assignee-filter']"
  );
  if (!search || !assignee) return null;

  let ancestor = search.parentElement;
  while (ancestor && !ancestor.contains(assignee)) {
    ancestor = ancestor.parentElement;
  }
  return ancestor?.parentElement ?? null;
};

const getQuickFiltersList = (): Element | null =>
  getNewFilterBar() ??
  document.querySelector("#ghx-quick-filters > ul") ??
  document.querySelector(
    "[data-testid='software-filters.ui.list-filter-container']"
  );

const isPageReady = (): boolean => {
  const quickFiltersList = getQuickFiltersList();
  return !!quickFiltersList;
};

const jiraStandupOrderContainerId = "jiraStandupOrderContainer";

const init = (): void => {
  const quickFiltersList = getQuickFiltersList();
  quickFiltersList.classList.add("jira-standup-parent-container");

  const container = document.createElement("div");
  container.id = jiraStandupOrderContainerId;
  quickFiltersList.appendChild(container);
};

if (isDev) {
  new App({
    target: document.getElementById("app"),
  });
} else {
  setInterval(() => {
    if (isOnJiraBoard()) {
      if (isPageReady() && !hasInitialised) {
        hasInitialised = true;
        setTimeout(() => {
          init();
          new App({
            target: document.getElementById(jiraStandupOrderContainerId),
          });
        }, 500);
      }
    } else {
      hasInitialised = false;
    }
  }, 500);
}
