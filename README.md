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

- The gallery shuffles all 66 destinations each time you open the page. Three photos and their matching regional maps change together every six seconds. A full cycle lasts about two minutes and twelve seconds. Use **Pause** to hold a set or the arrows to move between sets. With reduced motion enabled, select **Play** to start.
- Select a photo or map to see it full size. The slideshow waits while you use the viewer. Switch between **Photo** and **Map** to explore the same area, or use the arrows to browse all 66 pairs. Select the map to zoom and drag to pan. The examples are separate from your imported lists.
- **Explore** a country, open a state or province, then select a metropolitan area to see its places. Use **Group by** for nearby cities, themes, seasons or individual places. Local areas outside mapped metros have a separate label.
- **Routes** suggests stops in order of proximity. Straight-line segments can cross water or borders. Check roads and transport before leaving.
- **When to go** ranks months by historical daytime highs and rainfall for your weather preference. These estimates omit prices, closures, crowds and live forecasts.
- **My trip** lets you arrange stops and save a copy. Use the same lists in the same order when restoring a trip backup.

## Privacy

Files are read in this browser tab. There is no account, file upload endpoint, analytics script or online geocoder. GitHub Pages receives regular web requests for site files and gallery images in the order they appear. Opening a Maps or Directions link sends the selected destination or route to Google.

Download your trip before refreshing, closing the tab or choosing **New list**. The app keeps no persistent copy of your lists or trips. To avoid repeating the same photos on refresh, the gallery remembers just the three opening photo numbers in the current browser history entry. Your original export and any files you save can contain personal data. Keep those files on your device and out of public repositories and issues.

## How the map works

Coordinates come from CSV columns, embedded Google Maps coordinates or an estimate decoded from a Maps feature identifier. A map centre can differ from a pin. Short links are never followed automatically. See **Check location** for entries that cannot be placed reliably. Verify the original Maps link before travelling.

The atlas uses generalized borders and nearby settlements, so assignments around coasts and borders can be approximate. Some city names refer to a nearby town or district. Metro boundaries vary by country and year. Climate estimates use the closest available half-degree land grid cell within 80 km.

## Run locally

Download the code and open `index.html` in a current browser with native gzip and raw deflate support. If local file restrictions prevent scripts loading, run `python -m http.server 8000 --bind 127.0.0.1` from the project directory and visit [localhost](http://127.0.0.1:8000/). No build, dependencies or API key are needed. Run `node --test test.cjs` with Node.js 22 or newer for sample import and geography checks.

## Data and credits

### Gallery

The sample maps show aggregate counts by region. The gallery pairs them with 66 photographs from Wikimedia Commons. The photos are locally hosted, unmodified Wikimedia previews. Previews use a closer crop in the page layout. Select a photo to see its full frame and credit.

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
| [Milford Sound, New Zealand](https://commons.wikimedia.org/wiki/File:Milford_Sound_%28New_Zealand%29.JPG) | Maros Mraz (Maros) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Uluru, Australia](https://commons.wikimedia.org/wiki/File:ULURU.jpg) | Ek2030372672 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Iguazú Falls, Argentina and Brazil](https://commons.wikimedia.org/wiki/File:Aerial_Foz_de_Igua%C3%A7u_26_Nov_2005.jpg) | Mariordo (Mario Roberto Durán Ortiz) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Cocora Valley, Colombia](https://commons.wikimedia.org/wiki/File:Valle_del_cocora_-_general_view.jpg) | Angela Calle and Daniel Di Palma | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Guatapé, Colombia](https://commons.wikimedia.org/wiki/File:Guatape_-_Antioquia_-_camilogaleano%28.%29com.jpg) | camilogaleano.com | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Antelope Canyon, United States](https://commons.wikimedia.org/wiki/File:USA_Antelope-Canyon.jpg) | Lucas Löffler | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) |
| [Bryce Canyon, Utah, USA](https://commons.wikimedia.org/wiki/File:Inspiration_Point_Bryce_Canyon_November_2018_panorama.jpg) | King of Hearts | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Monument Valley, United States](https://commons.wikimedia.org/wiki/File:Monument_Valley,_Utah,_USA_%2823611451292%29.jpg) | Domenico Convertini | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| [Yosemite, United States](https://commons.wikimedia.org/wiki/File:Tunnel_View,_Yosemite_Valley,_Yosemite_NP_-_Diliff.jpg) | Photo by DAVID ILIFF | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Grand Prismatic Spring, Yellowstone, USA](https://commons.wikimedia.org/wiki/File:Aerial_image_of_Grand_Prismatic_Spring_%28view_from_the_south%29.jpg) | Carsten Steger | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Golden Gate Bridge, San Francisco](https://commons.wikimedia.org/wiki/File:Golden_Gate_Bridge_as_seen_from_Battery_East.jpg) | © Frank Schulenburg | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Vancouver, Canada](https://commons.wikimedia.org/wiki/File:Vancouver_harbour_skyline_%2844723845851%29.jpg) | dronepicr | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| [Glenfinnan Viaduct, Scotland](https://commons.wikimedia.org/wiki/File:Glenfinnan_Viaduct_-_2022.jpg) | Matthieu Riegler, CC-by | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| [Edinburgh, United Kingdom](https://commons.wikimedia.org/wiki/File:Edinburgh_Castle_from_Esplanade_20211019.jpg) | Daniel Kraft | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Skógafoss, Iceland](https://commons.wikimedia.org/wiki/File:2008-05-24_35_Sk%C3%B3gafoss.jpg) | Hansueli Krapf | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Nyhavn, Copenhagen, Denmark](https://commons.wikimedia.org/wiki/File:The_Nyhavn_Canal_3.jpg) | European Commission · © European Union, 2026 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Bruges, Belgium](https://commons.wikimedia.org/wiki/File:Br%C3%BCgge_Blick_vom_Belfried_4.jpg) | Zairon | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Hallstatt, Austria](https://commons.wikimedia.org/wiki/File:Hallstatt_-_Zentrum_.JPG) | C.Stadler/Bwag | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Matterhorn, Switzerland](https://commons.wikimedia.org/wiki/File:Matterhorn_from_Domh%C3%BCtte_-_2.jpg) | chil / Camptocamp.org, adapted by Zacharie Grossen | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Rothenburg, Germany](https://commons.wikimedia.org/wiki/File:Rothenburg_BW_4.JPG) | Berthold Werner | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) |
| [Gordes, France](https://commons.wikimedia.org/wiki/File:1_gordes_pano_2016.jpg) | Chensiyuan | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Carcassonne, France](https://commons.wikimedia.org/wiki/File:1_carcassonne_aerial_2016.jpg) | Chensiyuan | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Colmar, France](https://commons.wikimedia.org/wiki/File:View_of_%C3%89glise_Saint-Martin_%2843833049001%29.jpg) | --sinava-- from Berlin | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| [The Louvre, Paris, France](https://commons.wikimedia.org/wiki/File:Louvre_Museum_Wikimedia_Commons.jpg) | Benh Lieu Song | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Colosseum, Rome, Italy](https://commons.wikimedia.org/wiki/File:Colosseo_2020.jpg) | FeaturedPics | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Ponte Vecchio, Italy](https://commons.wikimedia.org/wiki/File:Ponte_Vecchio_from_Ponte_alle_Grazie.jpg) | Ingo Mehling | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Cinque Terre, Italy](https://commons.wikimedia.org/wiki/File:Cinque_Terre_%28Italy,_October_2020%29_-_24_%2850543603956%29.jpg) | Bruno Rijsman | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| [Portofino, Italy](https://commons.wikimedia.org/wiki/File:Portofino,_Italy_2025.jpg) | Quintin Soloviev | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Milan Cathedral, Italy](https://commons.wikimedia.org/wiki/File:Milan_Cathedral_from_Piazza_del_Duomo.jpg) | Jiuguang Wang | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Ancient Theatre of Taormina, Sicily](https://commons.wikimedia.org/wiki/File:Ancient_Greek-Roman_theatre_%28Taormina%29_15.jpg) | Derbrauni | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Alhambra, Spain](https://commons.wikimedia.org/wiki/File:Granada_-_View_from_Mirador_de_San_Nicol%C3%A1s_-_02.jpg) | Diego Delso, delso.photo | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Aqueduct of Segovia, Spain](https://commons.wikimedia.org/wiki/File:Aqueduct_of_Segovia_08.jpg) | Bernard Gagnon | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Belém Tower, Portugal](https://commons.wikimedia.org/wiki/File:Torre_Bel%C3%A9m_April_2009-4a.jpg) | Alvesgaspar | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Acropolis of Athens, Greece](https://commons.wikimedia.org/wiki/File:1029_Acropolis_of_Athens_in_Greece_at_night_Photo_by_Giles_Laurent.jpg) | Giles Laurent | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Aphrodite’s Rock, Cyprus](https://commons.wikimedia.org/wiki/File:Roca_de_Afrodita,_Chipre,_2021-12-10,_DD_65.jpg) | Diego Delso, delso.photo | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Hagia Sophia, Turkey](https://commons.wikimedia.org/wiki/File:Hagia_Sophia_%28228968325%29.jpeg) | Adli Wahid | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Ephesus, Turkey](https://commons.wikimedia.org/wiki/File:Ephesus_Celsus_Library_Fa%C3%A7ade.jpg) | Benh Lieu Song | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [The Treasury, Petra, Jordan](https://commons.wikimedia.org/wiki/File:Al_khazneh.jpg) | Susanahajer | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Khor Virap, Armenia](https://commons.wikimedia.org/wiki/File:Monasterio_Khor_Virap,_Armenia,_2016-10-01,_DD_25.jpg) | Diego Delso, delso.photo | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Mestia, Svaneti, Georgia](https://commons.wikimedia.org/wiki/File:Gold_of_Svaneti.jpg) | Q-lieb-in | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Persepolis, Iran](https://commons.wikimedia.org/wiki/File:2018-09-21_Iran,_Persepolis,_Tachara_%28from_the_southeast%29.jpg) | Laurens R. Krol | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Bukhara, Uzbekistan](https://commons.wikimedia.org/wiki/File:Kalon-Ensemble_Buchara.jpg) | Euyasik | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [El Jem, Tunisia](https://commons.wikimedia.org/wiki/File:The_Amphitheatre_of_El_Jem,_built_around_AD_238_in_Thysdrus_in_Africa_Proconsularis,_the_estimated_capacity_is_35,000,_Tunisia_-_52717762494.jpg) | Carole Raddato | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| [Pyramid of Djoser, Saqqara, Egypt](https://commons.wikimedia.org/wiki/File:Sakkara_01.jpg) | Olaf Tausch | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| [Angkor Wat, Cambodia](https://commons.wikimedia.org/wiki/File:Angkor_Wat.jpg) | Bjørn Christian Tørrissen | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Wat Arun, Bangkok, Thailand](https://commons.wikimedia.org/wiki/File:%E0%B9%80%E0%B8%88%E0%B8%94%E0%B8%B5%E0%B8%A2%E0%B9%8C%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%98%E0%B8%B2%E0%B8%99%E0%B8%97%E0%B8%A3%E0%B8%87%E0%B8%9B%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%84%E0%B9%8C%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%AD%E0%B8%A3%E0%B8%B8%E0%B8%932.jpg) | Mastertongapollo | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Batu Caves, Selangor, Malaysia](https://commons.wikimedia.org/wiki/File:Batu_Caves_stairs_2022-05.jpg) | Chainwit. | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Marina Bay Sands, Singapore](https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_%28I%29.jpg) | Supanut Arunoprayote | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Wuzhen, China](https://commons.wikimedia.org/wiki/File:1_wuzhen_aerial_2023.jpg) | Chensiyuan | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Tokyo Tower, Japan](https://commons.wikimedia.org/wiki/File:Tokyo_Tower_2023.jpg) | Akonnchiroll | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Osaka Castle, Japan](https://commons.wikimedia.org/wiki/File:Osaka_Castle_03bs3200.jpg) | 663highland | [CC BY 2.5](https://creativecommons.org/licenses/by/2.5/) |
| [Hohensalzburg Fortress, Austria](https://commons.wikimedia.org/wiki/File:Salzburg_-_Festung_Hohensalzburg.JPG) | C.Stadler/Bwag | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Grand Place, Belgium](https://commons.wikimedia.org/wiki/File:Grand-Place,_Brussels_-_panorama,_June_2018.jpg) | Celuici | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Hout Bay, Cape Town, South Africa](https://commons.wikimedia.org/wiki/File:Chapman%27s_Peak_2022_02.jpg) | TapticInfo | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

### Geography and climate

- [Natural Earth](https://www.naturalearthdata.com/) provides public-domain land, water and administrative boundaries. Outlines are simplified.
- [GeoNames](https://www.geonames.org/export/) provides settlement names and locations under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The cities500 data was filtered, rounded and adapted for offline lookup.
- [Statistics Canada, 2021 Census digital boundary files](https://geo.statcan.gc.ca/geo_wa/rest/services/2021/Digital_boundary_files/MapServer) provide census divisions, municipalities and metropolitan areas. Adapted under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada). The [Greater Toronto Area](https://www.ontario.ca/page/ontario-population-projections) combines Toronto, Durham, Halton, Peel and York.
- [U.S. Census Bureau, 2024 cartographic boundary files](https://www.census.gov/geographies/mapping-files/2024/geo/carto-boundary-file.html) provide county and metropolitan or micropolitan areas.
- [European Commission, Joint Research Centre, GHS-FUA R2019A](https://human-settlement.emergency.copernicus.eu/ghs_fua.php) provides estimated functional urban areas for 2015. Shapes and names have been simplified for planning.
- The [NOAA Physical Sciences Laboratory](https://psl.noaa.gov/), Boulder, Colorado, USA, provides CPC [global temperature](https://psl.noaa.gov/data/gridded/data.cpc.globaltemp.html) and [precipitation](https://psl.noaa.gov/data/gridded/data.cpc.globalprecip.html) data. Monthly highs and rainfall totals are derived from 1991–2020 daily long-term means and rounded for compact storage.

Saved Atlas is an independent project. No affiliation with or endorsement by Google or the data providers is implied.
