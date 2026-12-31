AURORA ATLAS

Extract the whole folder and open index.html in a modern browser.
Keep the four web files together. No build, database, server, login or key.
For hosting, copy those files to a static web host. The page sends preset
destination coordinates to Open-Meteo and requests NOAA's Kp feed on load
and refresh. No personal location is requested. Offline, or if the browser
blocks either feed, assumed values replace unavailable data.

Select a destination and a local evening. The list compares the same
calendar date in each location, not simultaneous UTC observations.
The photograph is illustrative and stays the same across destinations.

METHOD
The percentages are illustrative planning probabilities, not validated
forecasts or historical observations. Clear-night and cloud baseline
percentages are editable assumptions at the top of app.js. The approximate
75% clear-night rate for Kilpisjärvi is informed by FMI. Other values
are subjective estimates, not measured city climatology.

For six hours starting at 20:00 local, solar altitude supplies a darkness
weight from zero at -6 degrees to one at -15 degrees. The model uses the
peak available Kp in dark hours, or 2 by default. The base percentage
is multiplied by exp(0.15 * (Kp - 2)), capped at 97%, then multiplied by
the darkness-weighted clear fraction raised to 0.72, a duration factor
saturating at four dark hours, a seasonal factor (0.88 to 1) and a moon
factor (0.90 to 1). Darkness and moon phase use simplified astronomy.
The cloud figure is the mean of available forecast hours. Dashes mean
no usable input. Partial nights may mix forecast and assumed values.
City lighting, moonrise, local terrain and sudden storms are not modeled.
Small differences between dates or rankings are not meaningful.

REFERENCES AND DATA
https://en.ilmatieteenlaitos.fi/auroras-in-finland
https://www.swpc.noaa.gov/products/3-day-forecast
https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json
Weather data by Open-Meteo, aggregated and adjusted as described above.
https://open-meteo.com/en/docs
https://creativecommons.org/licenses/by/4.0/
Review provider usage terms before commercial or high-traffic deployment.
