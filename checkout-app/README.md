# Shop and seller workspace

Standalone application. No products are preloaded.

## Run

```sh
cd checkout-app
npm start
```

Open http://localhost:3001 for the shop and http://localhost:3001/seller for the seller workspace. Set `PORT` to change the port.

Use the language selector in the header to switch between English and Malayalam. Sellers can enter an optional Malayalam product name.

## Workflow

1. The seller adds products, rates and availability.
2. Customers select quantities and enter their contact and address details at checkout. They can explicitly share device coordinates.
3. New orders appear in the seller workspace, which refreshes every five seconds.
4. For an order with coordinates, the seller can request their own device location and compare driving routes. The shortest returned route is displayed with distance, estimated duration and directions.

The routing request sends both coordinates to the public OSRM routing service. The map loads OpenStreetMap tiles. The service may return only a limited set of alternatives, so the displayed route is the shortest among those returned. Without shared coordinates, the seller can open address directions in Google Maps.

Device location requires browser permission and usually HTTPS or localhost. No continuous tracking runs.

## Storage and deployment

Products and orders are stored in `data/products.json` and `data/orders.jsonl`. Set `PRODUCTS_FILE` and `ORDERS_FILE` to change their locations.

This is a local workspace without seller authentication or payment processing. Do not expose it publicly or collect real customer information until a production implementation is in place. It needs a persistent filesystem.

## Test

```sh
npm test
```
