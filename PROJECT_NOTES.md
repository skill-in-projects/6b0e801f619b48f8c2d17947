# Black Friday Deal Checker: project notes

## What the app is for
A personal tool for checking whether a Black Friday discount is a real deal. The user enters a product, its store and the prices seen, and logs new prices each time they check. The app tags each deal from those logged prices.

## Main screens
- **Deal checker** (`/`): cards for each deal, sorted by rating then landed cost. Filters by rating and by Israel / abroad. Fake discounts are not shown as cards; they appear in a "Deals to watch out for" box at the bottom. Each card has "Go to product page", "More details" (notes, cost breakdown, price history, competitors, sale end, last checked, log a new price, remove).
- **Add a deal** (`/#/add`): form for a new deal, including up to 3 competitor prices. At the top, "Paste the product page" + "Fill in from page" sends pasted page text to Gemini, which fills only the fields written in the text (never guesses). One Gemini call per click.

## API endpoints
- `GET /api/deals`: all deals with their rating, landed cost, price history and competitors.
- `POST /api/deals`: add a deal (with its first price and competitor prices).
- `POST /api/deals/{id}/prices`: log a new price for a deal.
- `DELETE /api/deals/{id}`: remove a deal.
- `POST /api/deals/read-page` `{ text }`: Gemini reads pasted product page text, returns form fields (nulls when not in text). Handles credit/limit codes with clear messages.

## Agent roadmap (user asked to build a deal "agent")
Step 1 done: paste-to-fill. Next ideas: holiday sale calendar with countdown; price-history service via the user's own integration (none added yet; no outside service can be called until they add one).

## Tag rules (checked in this order, first match wins)
1. Fake discount: a price was more than 5% higher within the last 30 days, or the store's "original" price was not in the log for the last 90 days.
2. Genuine deal: current price is the lowest in the last 90 days, and it was higher earlier in that period.
3. Good price: at least 20% below the median of the last 180 days.
4. Small discount: below the median, by less than 20%.
5. No discount: at or above the median.
6. Can't verify: fewer than two logged prices in the last 6 months.

## Decisions and limits
- The app does not open store pages or check prices by itself. The user types prices in and logs new ones; the ratings are only as good as that log.
- Product page and picture links are saved as typed (https only) and are not checked.
- Extra costs (shipping, duties, VAT) are a single number the user enters.
- Prices are shown in the currency the user picks (₪, $, £, €); no exchange rates.
- Store description ("one line about the company") is not included yet.
