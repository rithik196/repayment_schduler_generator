# Repayment Schedule Generation

A React + Spring Boot implementation of the uploaded Repayment Schedule Generation functional specification.

## Requirements
- Java 17+
- Maven 3.8+
- Node.js 18+
- npm

## Run the backend
```bash
cd backend
mvn spring-boot:run
```
Backend: http://localhost:8080  
H2 console: http://localhost:8080/h2-console  
JDBC URL: `jdbc:h2:mem:repaymentdb`  
Username: `sa`  
Password: (blank)

> H2 runs in-memory: data is lost when the app/Tomcat restarts (no DB setup needed).

## Run the frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173

## Deploy to Tomcat 10.1+ (Java 17+)
Spring Boot 3 requires Tomcat **10.1 or newer** (Jakarta EE). Tomcat 9 will not work.

**Backend**
```bash
cd backend
mvn clean package -DskipTests
```
Copy `backend/target/repayment-api.war` to `<TOMCAT_HOME>/webapps/`.  
API: `http://<host>:8080/repayment-api/api/schedules`

**Frontend**
```bash
cd frontend
npm install
npm run build
```
Create `<TOMCAT_HOME>/webapps/repayment-ui/` and copy the **contents** of `frontend/dist/` into it.  
UI: `http://<host>:8080/repayment-ui/`

The production build uses `VITE_API_BASE_URL` from `frontend/.env.production`. Set it before building and rebuild after changes. If the API is on a different origin, the backend CORS configuration must also allow the frontend's origin.

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/schedules` | Create a draft schedule |
| POST | `/api/schedules/{id}/rows` | Calculate and append a repayment period |
| GET | `/api/schedules/{id}` | Retrieve schedule |
| POST | `/api/schedules/{id}/save` | Save/finalize schedule |

### Test the APIs with Swagger UI

Start the backend and open:

- Local Spring Boot: `http://localhost:8080/swagger-ui.html`
- Tomcat: `https://fabdemo.newgensoftware.net:8443/repayment-api/swagger-ui.html`

Expand an endpoint, click **Try it out**, fill in any required ID or request body,
then click **Execute**. Start with `POST /api/schedules`, copy the `scheduleId`
from its response, and use it in the other endpoints. The JSON body examples and
date requirements below also apply to Swagger UI.

The OpenAPI document is available at `/v3/api-docs` under the same application
context. Swagger UI and the API do not require authentication in this starter;
restrict access before exposing them on a shared or public server.

### Test the APIs with Postman

Start the backend, open Postman, and create and select an environment with these variables:

| Variable | Current value |
|---|---|
| `baseUrl` | `http://localhost:8080/api` for local Spring Boot, or `https://fabdemo.newgensoftware.net:8443/repayment-api/api` for your Tomcat deployment |
| `scheduleId` | Leave empty initially; fill it from the create response |

Send the requests below in order. Select **No Auth** for each request. URLs use the
Postman environment variables `{{baseUrl}}` and `{{scheduleId}}`.

#### 1. Create a draft schedule

- Method: **POST**
- URL: `{{baseUrl}}/schedules`
- Body: **none**

Click **Send**. Example response (HTTP 200):
```json
{
  "scheduleId": "a-generated-id",
  "saved": false,
  "rows": [],
  "totalPrincipalPayment": 0.00,
  "totalProfit": 0.00,
  "totalDue": 0.00,
  "closingBalance": 0.00
}
```
Copy the actual `scheduleId` from the response into the environment's
`scheduleId` current value and save the environment.

#### 2. Add a schedule row

- Method: **POST**
- URL: `{{baseUrl}}/schedules/{{scheduleId}}/rows`
- Body: **raw** → **JSON** (`Content-Type: application/json`)

```json
{
  "principalOutstanding": 1000000,
  "fromDate": "2030-01-01",
  "toDate": "2030-01-31",
  "principalPayment": 100000,
  "rate": 12,
  "dayBasis": 360
}
```
Click **Send**. The HTTP 200 response contains the new row and totals. With the
dates and amounts above, the row's profit is `10000.00`, balance is `900000.00`,
and total due is `110000.00`.

The first `fromDate` must be today or later according to the server's date, and
`toDate` must be later than `fromDate`; update the dates if necessary. Send
amounts as JSON numbers without commas.

To add another row, send another **POST** to the same URL with this body:
```json
{
  "toDate": "2030-03-02",
  "principalPayment": 100000,
  "rate": 12,
  "dayBasis": 360
}
```
Choose a `toDate` later than the previous row's `toDate`. The backend derives
the opening principal and from date from the previous row.

#### 3. Retrieve the schedule

- Method: **GET**
- URL: `{{baseUrl}}/schedules/{{scheduleId}}`
- Body: **none**

Click **Send**. The HTTP 200 response contains the schedule ID, saved status,
rows, and totals.

#### 4. Finalize the schedule

- Method: **POST**
- URL: `{{baseUrl}}/schedules/{{scheduleId}}/save`
- Body: **none**

Click **Send**. The HTTP 200 response contains `saved: true`. Add all desired
rows before saving; saved schedules cannot be modified. The in-memory schedule
is lost on restart, so create a new schedule and update `scheduleId` after restarting.

## Implementation notes
- Financial calculations are performed only in Spring Boot using `BigDecimal` and HALF_UP rounding to 2 decimal places.
- Profit = opening principal x annual rate x calendar days / (day basis x 100).
- Balance = opening principal - principal payment.
- Total Due = principal payment + profit.
- From Date on the first row cannot be earlier than the server's current date.
- Day Basis defaults to 365 in the UI; 360 is also supported.
- Amount fields, schedule rows, and totals use US digit grouping, for example `1,000,000.00`.
- H2 in-memory storage is used for this starter, so schedules are not persisted across restarts.
- The spec's example includes a Total Due column even though its initial grid-column list omits it; this implementation includes Total Due because the specification defines its formula and displays it in the example.
- The Save action finalizes the schedule and prevents further changes. Authentication, authorization, audit history, and production database configuration are not included in this starter.
