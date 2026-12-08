mapboxgl.accessToken =mapToken;
const mapStyle = theme => `mapbox://styles/mapbox/${theme === 'dark' ? 'dark-v11' : 'streets-v12'}`;
const map = new mapboxgl.Map({
    container: 'map',
    style: mapStyle(document.documentElement.getAttribute('data-theme')),
    center: listing.geometry.coordinates, 
    zoom: 9,
});
window.mapInstance = map;
window.addEventListener('themechange', event => map.setStyle(mapStyle(event.detail)));

map.on('load', () => {
    map.resize();
});

const marker=new mapboxgl.Marker({color:"red"})
    .setLngLat(listing.geometry.coordinates)
    .setPopup(new mapboxgl.Popup({offset:25}).setHTML(
        `<h4>${escapeHtml(listing.title)}</h4><p>Exact Location provided after booking!</p>`
    ))
    .addTo(map);
