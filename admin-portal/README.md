# Solaris Café - Executive Management Console

A standalone, self-contained portal designed for cafe operators, owners, and directors.

## 🚀 Features

- **Executive KPI Bento Grid**: Real-time Gross Revenue, Order Volume, Table Bookings, Club Subscribers, and Open Applicants.
- **Pay at Counter Audit**: View and manage orders with Pay at Counter settlement.
- **Table Reservations Suite**: Filter by location (SoHo, Brooklyn, Downtown) and seat parties in 1 click.
- **Private Inquiries & Wholesale**: Manage wholesale coffee inquiries and private buyout event proposals.
- **Job Applications Management**: Review candidates, experience, and portfolios from careers form.
- **Reviews Moderation**: Approve and feature reviews on customer storefront.
- **Newsletter Subscribers CSV Export**: 1-click export of mailing list to CSV.

## 📦 How to Run Locally

```bash
cd admin-portal
npm run dev
# or
npx serve -l 5175 .
```
Access at: http://localhost:5175

## 🌐 Standalone Vercel Deployment

Deploy directly from this directory:
```bash
cd admin-portal
npx vercel --prod
```
Or in the Vercel Dashboard, import the repository and set the **Root Directory** to `admin-portal`.
