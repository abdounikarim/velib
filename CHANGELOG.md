# Changelog

What changed in each version of the site. Versions follow the release tags
(see README, Release to production).

## Not released yet

### New

- Read the API keys from environment variables
- Serve the dev server over HTTPS with mkcert
- Use advanced markers for the stations (B4)
- Deploy the site on Vercel, with dev as pre-production
- Draw the map with Leaflet and OpenStreetMap, without an API key
- Show a flag next to each language in the language menu
- Serve the icons and the font from the site, not from Google Fonts
- Read the Vélo'v feed through a relay cached by Vercel
- Send a strict Content Security Policy
- Start in the browser's language on a first visit
- Report browser errors to Sentry when its key is set
- Find the nearest station with a bike
- Find the nearest station with a free dock
- Search an address and open the nearest station with a bike
- Filter the stations with a bike, or with a free dock
- Keep favorite stations and show only them
- Say plainly that the reservation is simulated
- Make the app installable on phones and computers
- Keep the app and the last stations for offline use
- Replace the slideshow with a short folded help so the map shows first
- Give each station a link to share
- Always show when the stations were updated, with a refresh button
- Tell electric and mechanical bikes apart, and show the bike count on each pin
- Show the map full screen on phones, with the station in a sheet over it
- Follow the device's dark theme
- Show the other JCDecaux bike-share cities, with a city menu
- Describe the site to search engines and share previews
- Measure the audience without cookies with Vercel Web Analytics

### Fixed

- Replace the Google Maps API key with a placeholder
- Replace the JCDecaux API key with a placeholder
- Install the marker clusterer with pnpm (B1)
- Load the marker icons over HTTPS (B15)
- Show bonus stations as bonus (B3)
- Restore the station's own icon after a reservation (B5)
- Reset the signature state when the canvas opens (B6)
- Sign with any pointer, exactly under it (B7)
- Refuse a reservation without a signature (B8)
- Keep a single reservation countdown (B9)
- Close the reservation block cleanly and stop stacking handlers (B10, B11)
- Compute the bike count from the station data (B12)
- Tell the user when the stations cannot be loaded (B13)
- Show station names and addresses as text (B14)
- Load Google Maps with the official loader and wait for the map (B2, B18)

### Documentation

- Add a Taskfile and a README
- Mention the type check in the README
- Add the MIT license and complete the README
- Rewrite the legal notice for the app as it is now

### Code

- Format the code with Prettier
- Load the map page from a single entry point
- Use const, let, method shorthand and arrow functions
- Turn the map, marker and data scripts into ES modules
- Turn the panel, reservation and signature scripts into ES modules
- Load the stations with fetch and async/await
- Type the stations and turn on strict mode
- Extract the station logic into pure, tested functions
- Keep the application state apart from the display
- Put Google Maps behind a MapProvider interface
- Turn the menu, the slideshow and the message dialog into Svelte components
- Turn the data states, the station list and the language menu into Svelte components
- Turn the station panel, the reservation and the signature into Svelte components
- Finish the Svelte migration with the map component and a cleanup

### Tests

- Add Playwright end-to-end tests with stubbed third-party services
- Cover the station panel
- Cover the reservation flow
- Cover the mobile layout and reservations after a reload
- Add Vitest for unit tests
- Fix flaky webkit e2e checks
- Click only map markers that are not covered by the page
- Dispatch the click on map markers the pointer cannot reach
- Test the Svelte components with Testing Library, and measure coverage

### Build and tooling

- Add .gitignore and remove IDE and OS files
- Add package.json and pin Node.js and pnpm versions
- Serve and build the site with Vite
- Run the build and all tests on GitHub Actions
- Remove the Google App Engine configuration
- Add an EditorConfig file
- Lint the code with ESLint
- Check staged files before each commit
- Keep dependencies up to date with Dependabot
- Add a Docker development environment
- Set up and start the whole dev environment with task install
- Install jQuery with pnpm instead of the CDN
- Install Materialize with pnpm instead of the CDN
- Switch the app code to TypeScript
- Remove the .env file, which the app no longer needs
- Render the map page with Svelte 5
- Run smoke tests against each Vercel deployment
- Release to production by pushing a version tag
- Pin the actions to commits, and add CodeQL and OpenSSF Scorecard
- Audit each Vercel preview with Lighthouse
- Keep the JavaScript and CSS the page loads first under a size budget
- Check production and its station feed every hour
