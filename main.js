import './style.css';
import {Map, View} from 'ol';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import XYZ from 'ol/source/XYZ.js';
import LayerGroup from 'ol/layer/Group.js';
import TileWMS from 'ol/source/TileWMS.js';
import Graticule from 'ol/layer/Graticule.js'
import MousePosition from 'ol/control/MousePosition.js'
import {createStringXY} from 'ol/coordinate';
import proj4 from 'proj4';
import {register} from 'ol/proj/proj4';
import ScaleLine from 'ol/control/ScaleLine.js';

proj4.defs("EPSG:7800","+proj=utm +zone=35 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs +type=crs");
register(proj4);
proj4.defs("EPSG:7801","+proj=lcc +lat_0=42.6678756833333 +lon_0=25.5 +lat_1=42 +lat_2=43.3333333333333 +x_0=500000 +y_0=4725824.3591 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs +type=crs");
register(proj4);

//Създаване на изглед на картата

const view = new View ({
  center: [2930045.321582, 5263759.515830],
  zoom: 8
});

//Създаване на карта

const map = new Map({
  target: 'map',
  view: view
  });

//Добавяне на базови карти

const osmMap = new TileLayer({
  source: new OSM(),
  visible: true, 
  title: 'OSM'
});

const googleSAT = new TileLayer({
  source: new XYZ ({
    url:'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}'
  }),
  visible: false,
  title: 'googleSAT'
})

const baseLayerGroup = new LayerGroup({
  layers: [osmMap, googleSAT]
})

map.addLayer(baseLayerGroup);

//Превключване на слоевете за базовите карти

const baseLayerElements = document.querySelectorAll('.basemap > input[type=radio]');
for(let baseLayerElement of baseLayerElements){
  baseLayerElement.addEventListener('change', function(){
    let baseLayerElementValue = this.value;
    baseLayerGroup.getLayers().forEach(function(element, index, array){
      let baseLayerTitle = element.get('title');
      element.setVisible(baseLayerTitle===baseLayerElementValue);
    })
  })
}

//Добавяне на слоеве от Geoserver за област Сливен//

const wmsURL = 'http://localhost:8080/geoserver/SlivenData/wms'

const districtborders = new TileLayer({
  source: new TileWMS({
    url:wmsURL, 
    params: {'VERSION': '1.1.0', tiled: true, 'LAYERS':'SlivenData:districtborders'},
    serverType: 'geoserver',
  }),
  visible:true,
  title: "districtborders" // да е същото като value в html-a
})

map.addLayer (districtborders)

const rivers = new TileLayer({
  source: new TileWMS({
    url:wmsURL,
    params: {'VERSION': '1.1.0', tiled: true, 'LAYERS': 'SlivenData:rivers'},
    serverType: 'geoserver',
  }),
  visible:true,
  title: "rivers" // да е същото като value в html-a
})

map.addLayer (rivers)

const cities = new TileLayer({
  source: new TileWMS({
    url:wmsURL,
    params: {'VERSION': '1.1.0', tiled: true, 'LAYERS': 'SlivenData:cities'},
    serverType: 'geoserver',
  }),
  visible:true,
  title: "cities" // да е същото като value в html-a
})

map.addLayer (cities)

const soils = new TileLayer({
  source: new TileWMS({
    url:wmsURL,
    params: {'VERSION': '1.1.0', tiled: true, 'LAYERS': 'SlivenData:soils'},
    serverType: 'geoserver',
  }),
  visible:true,
  title: "soils" // да е същото като value в html-a
})

map.addLayer (soils)

const municipalities = new TileLayer({
  source: new TileWMS({
    url:wmsURL,
    params: {'VERSION': '1.1.0', tiled: true, 'LAYERS': 'SlivenData:municipalities'},
    serverType: 'geoserver',
  }),
  visible:true,
  title: "municipalities" // да е същото като value в html-a
})

map.addLayer (municipalities)

//Групиране на основните слоеве
const slivenLayersGroup = new LayerGroup({
  layers: [districtborders, rivers, cities, soils, municipalities]
})

map.addLayer (slivenLayersGroup)

//Създаване на градусна мрежа
const Mygraticule = new Graticule ({
  showLabels: true,
});

map.addLayer(Mygraticule);

//Добавяне на контроли на картата
const mousePositionControl = new MousePosition({
  coordinateFormat: createStringXY(0),
  projection: 'EPSG:7801'
})

map.addControl (mousePositionControl);

const scaleControl = new ScaleLine({
  text: true,
  bar: true,
  steps: 6,
  minWidth: 140
})
map.addControl(scaleControl)


//Избор на проекция за координатите на курсура на мишката
const projectionSelect = document.getElementById('Myprojection');
projectionSelect.addEventListener('change', function(event){
  mousePositionControl.setProjection(event.target.value);
});

//Включване и изключване на слоеве

const LayerElements = document.querySelectorAll('.mymaps input[type="checkbox"]');

LayerElements.forEach(checkbox => {
    checkbox.addEventListener('change', function() {
        const layerTitle = this.value;
        const layer = slivenLayersGroup.getLayers().getArray() // slivenLayersGroup е името на константата със списака от слоеве
            .find(item => item.get('title') === layerTitle);

        if (layer) {
            layer.setVisible(this.checked);
        }
    });
});

// Показване/скриване на слайдера при натискане върху името на слоя

const layerToggleButtons = document.querySelectorAll('.layer-toggle');

layerToggleButtons.forEach(button => {
    button.addEventListener('click', function() {
        const layerItem = this.closest('.layer-item');
        const opacityRow = layerItem.querySelector('.opacity-row');
        const isExpanded = this.getAttribute('aria-expanded') === 'true';

        opacityRow.hidden = isExpanded;
        this.setAttribute('aria-expanded', String(!isExpanded));
    });
});


// Управление на прозрачността на слоевете

const opacitySliders = document.querySelectorAll('.opacity-slider');

opacitySliders.forEach(slider => {
    slider.addEventListener('input', function() {
        const layerTitle = this.dataset.layer;
        const opacityValue = parseFloat(this.value);

        // Намираме слоя по неговото title
        const layer = slivenLayersGroup.getLayers().getArray()
            .find(item => item.get('title') === layerTitle);

        if (layer) {
            layer.setOpacity(opacityValue);
        }
    });
});

//Изтегляне на векторни данни в geoJSON format


const urlWFS = 'http://localhost:8080/geoserver/SlivenData/ows'

document.getElementById('downdistrictborders').addEventListener('click', function () {

  const url = urlWFS +
              "?service=WFS&version=1.0.0&request=GetFeature&"+
              "typeName=SlivenData%3Adistrictborders&outputFormat=application%2Fjson&maxFeatures=50";

  fetch(url)
    .then(response => response.blob())
    .then(blob => {
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = "DistrictBorders.geojson";
      link.click();
    });
});

document.getElementById('downrivers').addEventListener('click', function () {

  const url = urlWFS +
              "?service=WFS&version=1.0.0&request=GetFeature&"+
              "typeName=SlivenData%3Arivers&outputFormat=application%2Fjson&maxFeatures=50";

  fetch(url)
    .then(response => response.blob())
    .then(blob => {
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = "Rivers.geojson";
      link.click();
    });
});

document.getElementById('downcities').addEventListener('click', function () {

  const url = urlWFS +
              "?service=WFS&version=1.0.0&request=GetFeature&"+
              "typeName=SlivenData%3Acities&outputFormat=application%2Fjson&maxFeatures=50";

  fetch(url)
    .then(response => response.blob())
    .then(blob => {
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = "Cities.geojson";
      link.click();
    });
});

document.getElementById('downsoils').addEventListener('click', function () {

  const url = urlWFS +
              "?service=WFS&version=1.0.0&request=GetFeature&"+
              "typeName=SlivenData%3Asoils&outputFormat=application%2Fjson&maxFeatures=50";

  fetch(url)
    .then(response => response.blob())
    .then(blob => {
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = "Soils.geojson";
      link.click();
    });
});

document.getElementById('downmunicipalities').addEventListener('click', function () {

  const url = urlWFS +
              "?service=WFS&version=1.0.0&request=GetFeature&"+
              "typeName=SlivenData%3Amunicipalities&outputFormat=application%2Fjson&maxFeatures=50";;

  fetch(url)
    .then(response => response.blob())
    .then(blob => {
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = "Municipalities.geojson";
      link.click();
    });
});

//Информация за обекти

map.on('singleclick', function (evt) {
  const viewResolution = map.getView().getResolution();

  const layersToQuery = [
    { name: "Инфо за община", layer: municipalities },
    { name: "Инфо за почви", layer: soils }
  ];

  const clickableLayers = [];

  const promises = layersToQuery.map(item => {
    const url = item.layer.getSource().getFeatureInfoUrl(
      evt.coordinate,
      viewResolution,
      'EPSG:3857',
      { 'INFO_FORMAT': 'application/json' }
    );

    return fetch(url)
      .then(r => r.json())
      .then(data => {
        if (data.features.length > 0) {
          clickableLayers.push({
            name: item.name,
            data: data
          });
        }
      });
  });

  Promise.all(promises).then(() => {
    const choiceDiv = document.getElementById('layerChoice');
    const infoDiv = document.getElementById('info');

    // Скрива старото инфо
    infoDiv.style.display = 'none';
    infoDiv.innerHTML = "";

    // Нулира менюто
    choiceDiv.innerHTML = "";

    // Няма обекти
    if (clickableLayers.length === 0) {
      choiceDiv.style.display = 'none';
      return;
    }

    // Само един слой има обект → директно показва инфото
    if (clickableLayers.length === 1) {
      choiceDiv.style.display = 'none';
      showFeatureInfo(clickableLayers[0].data, evt.pixel);
      return;
    }

    // Два или повече слоя
    choiceDiv.style.display = 'flex';
    choiceDiv.style.flexDirection = 'row';
    choiceDiv.style.gap = '10px';

    clickableLayers.forEach(item => {
      const btn = document.createElement('button');
      btn.textContent = item.name;
      btn.style.display = "block";
      btn.style.marginBottom = "5px";

      btn.onclick = () => {
        showFeatureInfo(item.data, evt.pixel);
      };

      choiceDiv.appendChild(btn);
    });

   });
});


function showFeatureInfo(data) {
  const infoDiv = document.getElementById('info');

  const props = data.features[0].properties;

  infoDiv.innerHTML = `
    <b>Информация:</b><br>
    ${Object.entries(props)
      .map(([k, v]) => `${k}: ${v}`)
      .join("<br>")}
  `;

  infoDiv.style.display = 'block';
}