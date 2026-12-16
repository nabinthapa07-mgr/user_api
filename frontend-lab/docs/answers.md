

\# Assignment 1.3 - Short Answers



\## 1. Flexbox vs CSS Grid



Flexbox is a one-dimensional layout system used to arrange elements in a row or column. CSS Grid is a two-dimensional layout system that handles rows and columns together.



Examples:

\- Flexbox: Navigation bars and buttons.

\- Grid: User cards and feature layouts.



\## 2. Utility-First CSS



Advantages:

1\. Faster styling because utility classes are ready to use.

2\. Consistent design without writing many custom CSS rules.



Disadvantages:

1\. HTML and JSX can become difficult to read because of many classes.

2\. Learning utility class names takes time.



\## 3. Design Tokens



Design tokens are reusable variables that store design values such as colours, spacing, fonts and border radius.



They are better than hard-coded colours because they:

\- Keep the design consistent.

\- Make global changes easier.

\- Support light and dark themes.



# Assignment 1.4 – Short Answers

## 1. Server State vs Client State

Server state is data stored and managed on a remote server, such as users fetched from an API. Client state is data managed locally in the browser, such as theme, search input, and UI preferences.

## 2. Why Redux Toolkit?

Redux Toolkit provides predictable and centralized state management. It is useful for larger applications with complex shared client state and multiple components.

## 3. What is staleTime?

staleTime defines how long fetched data is considered fresh by React Query. During this period, React Query does not automatically refetch the data on mount or focus.

## 4. Why is invalidateQueries preferred with a real API?

invalidateQueries marks cached data as stale and allows React Query to fetch updated data from the server. This keeps the cache synchronized with the server, which is the source of truth.

