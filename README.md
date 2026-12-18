# Saved Atlas

[Open Saved Atlas](https://khayoon.github.io/saved-atlas/) to explore your Google Maps lists, plan a route and compare months for a trip. Choose **Try a sample** to explore the map with 18 illustrative stops.

## Get your Google Maps lists

1. Open [Google Takeout](https://takeout.google.com/) and click **Deselect all**.
2. Scroll to **Saved** under S. **Check only Saved. Skip both Maps sections.** This is where Google exports lists such as *Want to go* and *Favorites*.
3. Click **Next step**, select **Export once**, keep ZIP as the file type and click **Create export**.
4. When Google sends the download link, download the ZIP. Drop it onto [Saved Atlas](https://khayoon.github.io/saved-atlas/) or use **Choose files**. You can also open one or more CSV files from the `Takeout/Saved` folder.
5. If the ZIP contains multiple lists, choose the ones you want and click **Open atlas**. Matching links are combined and retain their notes and list names.

**Seeing only addresses or Saved Places.json?** Return to Takeout and select **Saved**. For a large, multipart or localized archive, extract it first and choose the list CSVs directly. Limits are 32 MB per CSV, 64 MB of selected CSVs in total and 50,000 distinct places per session.

## Use your atlas

- Every six seconds the gallery shows three new destinations with their matching maps. Use **Pause** to hold a set or the arrows to move between sets. With reduced motion enabled, select **Play** to start.
- Select a photo or map to see it full size. The slideshow waits while you use the viewer. Switch between **Photo** and **Map** to explore the same area, or use the arrows to browse all twelve pairs. Select the map to zoom and drag to pan. The examples are separate from your imported lists.
- **Explore** a country, open a state or province, then select a metropolitan area to see its places. Use **Group by** for nearby cities, themes, seasons or individual places. Local areas outside mapped metros have a separate label.
- **Routes** suggests stops in order of proximity. Straight-line segments can cross water or borders. Check roads and transport before leaving.
- **When to go** ranks months by historical daytime highs and rainfall for your weather preference. These estimates omit prices, closures, crowds and live forecasts.
- **My trip** lets you arrange stops and save a copy. Use the same lists in the same order when restoring a trip backup.

## Privacy

Files are read in this browser tab. There is no account, file upload endpoint, analytics script or online geocoder. GitHub Pages receives regular web requests for the same site and map assets from everyone. Opening a Maps or Directions link sends the selected destination or route to Google.

Download your trip before refreshing, closing the tab or choosing **New list**. The app keeps no persistent copy. Your original export and any files you save can contain personal data. Keep those files on your device and out of public repositories and issues.

## How the map works

Coordinates come from CSV columns, embedded Google Maps coordinates or an estimate decoded from a Maps feature identifier. A map centre can differ from a pin. Short links are never followed automatically. See **Check location** for entries that cannot be placed reliably. Verify the original Maps link before travelling.

The atlas uses generalized borders and nearby settlements, so assignments around coasts and borders can be approximate. Some city names refer to a nearby town or district. Metro boundaries vary by country and year. Climate estimates use the closest available half-degree land grid cell within 80 km.

## Run locally

Download the code and open `index.html` in a current browser with native gzip and raw deflate support. If local file restrictions prevent scripts loading, run `python -m http.server 8000 --bind 127.0.0.1` from the project directory and visit [localhost](http://127.0.0.1:8000/). No build, dependencies or API key are needed. Run `node --test test.cjs` with Node.js 22 or newer for sample import and geography checks.

## Data and credits

### Gallery

The sample maps show aggregate counts by region. The gallery pairs them with twelve photographs from Wikimedia Commons. The photos are locally hosted, unmodified 1,280-pixel versions. Previews use a closer crop in the page layout. Select a photo to see its full frame and credit.

| Photograph | Photographer | License |
| --- | --- | --- |
| [Positano panorama](https://commons.wikimedia.org/wiki/File:Positano_panorama.jpg) | Nicola Cerroni | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Lake Louise panorama](https://commons.wikimedia.org/wiki/File:1_lake_louise_pano_2019.jpg) | Chensiyuan | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Kiyomizudera autumn](https://commons.wikimedia.org/wiki/File:Kiyomizudera_autumn.jpg) | lumoplank | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [Machu Picchu, Peru](https://commons.wikimedia.org/wiki/File:Peru_Machu_Picchu_Sunrise_2.jpg) | Allard Schmidt | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Wadi Rum, Jordan](https://commons.wikimedia.org/wiki/File:Wadi_Rum_desert_landscape%2C_Jordan%2C_2018.jpg) | [Middle East Minorities](https://middleeastminorities.org/) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Reine, Norway](https://commons.wikimedia.org/wiki/File:Reine-3.jpg) | Michael Haferkamp | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Oia, Greece](https://commons.wikimedia.org/wiki/File:Santorini_Oia.jpg) | Danbu14 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Tower Bridge, London, United Kingdom](https://commons.wikimedia.org/wiki/File:Tower_Bridge_at_dusk%2C_London.jpg) | Goyaldevender | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Hạ Long Bay, Vietnam](https://commons.wikimedia.org/wiki/File:H%E1%BA%A1_Long_Bay%2C_Ti_T%E1%BB%91p_Island%2C_2020-01_CN-01.jpg) | © Steffen Schmitz (Carschten) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Mont Saint-Michel, France](https://commons.wikimedia.org/wiki/File:1002_Mont-Saint-Michel_reflecting_in_the_water_during_sunset_Photo_by_Giles_Laurent.jpg) | Giles Laurent | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Neuschwanstein Castle, Germany](https://commons.wikimedia.org/wiki/File:Schloss_Neuschwanstein_Herbst.jpg) | Otto Domes | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Chefchaouen, Morocco](https://commons.wikimedia.org/wiki/File:Chefchaouen_%28Blue_City%29.jpg) | Allenfleming | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

### Geography and climate

- [Natural Earth](https://www.naturalearthdata.com/) provides public-domain land, water and administrative boundaries. Outlines are simplified.
- [GeoNames](https://www.geonames.org/export/) provides settlement names and locations under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The cities500 data was filtered, rounded and adapted for offline lookup.
- [Statistics Canada, 2021 Census digital boundary files](https://geo.statcan.gc.ca/geo_wa/rest/services/2021/Digital_boundary_files/MapServer) provide census divisions, municipalities and metropolitan areas. Adapted under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada). The [Greater Toronto Area](https://www.ontario.ca/page/ontario-population-projections) combines Toronto, Durham, Halton, Peel and York.
- [U.S. Census Bureau, 2024 cartographic boundary files](https://www.census.gov/geographies/mapping-files/2024/geo/carto-boundary-file.html) provide county and metropolitan or micropolitan areas.
- [European Commission, Joint Research Centre, GHS-FUA R2019A](https://human-settlement.emergency.copernicus.eu/ghs_fua.php) provides estimated functional urban areas for 2015. Shapes and names have been simplified for planning.
- The [NOAA Physical Sciences Laboratory](https://psl.noaa.gov/), Boulder, Colorado, USA, provides CPC [global temperature](https://psl.noaa.gov/data/gridded/data.cpc.globaltemp.html) and [precipitation](https://psl.noaa.gov/data/gridded/data.cpc.globalprecip.html) data. Monthly highs and rainfall totals are derived from 1991–2020 daily long-term means and rounded for compact storage.

Saved Atlas is an independent project. No affiliation with or endorsement by Google or the data providers is implied.
