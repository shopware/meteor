---
"@shopware-ag/meteor-admin-sdk": minor
---

Add the `analytics.kpi.summary.v1` service event contract to the internal service bridge. Copilot publishes it to the Analytics frame with the location ID `sw-main-hidden` to get today's KPIs compared with yesterday for the Command Center. The request is an object without required fields. The response is `{ status: 'success', generatedAt, currency, kpis }` or `{ status: 'error', code }`. Unknown fields are accepted, and KPI names, formats, change units, reasons and error codes are open strings, so Analytics can extend v1 without breaking publishers on an older SDK.
