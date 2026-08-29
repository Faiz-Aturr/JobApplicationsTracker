# Job Applications Tracker

A personal job application tracking dashboard built with **Vanilla HTML, CSS, and JavaScript**.

This project started as a small personal tool to organize job applications, but gradually evolved into a more complete productivity dashboard with application tracking, progress monitoring, reminders, data visualization, wishlist management, and company directory features.

All application data is stored locally in the browser using **localStorage**, so no backend or external database is required.

---

## Live Demo

🔗 [Open Job Applications Tracker](https://faiz-aturr.github.io/JobApplicationsTracker/)

## Preview

![Job Applications Tracker Dashboard](images/job_tracker_dashboard.png)

---

## Features

### Application Tracker

Track job applications with information such as:

- Company
- Position / Program
- Location
- Employment type
- Application source
- Application date
- Current progress
- Rejection notes
- Reminder date
- Reminder notes

Application progress can move through stages such as:

```text
Submitted
→ Emailed Back
→ Assessment
→ HR Interview
→ User Interview
→ LGD
→ MCU
→ Offering
```

Applications can also be marked as:

```text
Not Proceed
Rejected
```

---

## Dashboard & Statistics

The dashboard provides a quick overview of the current job search.

It includes statistics such as:

- Total applications
- Applications awaiting response
- Applications in active recruitment processes
- Offers received
- Closed / declined applications

Charts provide additional insight into application progress and job types.

![Job Tracker Charts](images/job_tracker_chart.png)

---

## Table & Kanban Views

Applications can be viewed either as a traditional table or as a Kanban board.

The Kanban view makes it easier to visually track applications across different recruitment stages and supports moving applications between progress categories.

![Job Tracker Kanban](images/job_tracker_kanban.png)

---

## Wishlist

The Wishlist section can be used to save interesting opportunities before applying.

It supports tracking information such as:

- Company
- Position / program
- Job posting link
- Application deadline
- Personal notes

![Job Tracker Wishlist](images/job_tracker_wishlist.png)

---

## Company Directory

The Company Directory provides a simple place to save useful company recruitment resources, such as:

- Company name
- Career portal
- Social media / recruitment page

![Job Tracker Company Directory](images/job_tracker_directory.png)

---

## Additional Features

The application also includes:

- Search
- Filtering
- Column sorting
- Pagination
- Inline editing
- Reminder management
- Notification center
- CSV import
- CSV export
- Dark mode
- Persistent interface preferences
- Table / Kanban view switching
- Rejection notes
- Basic job-search insights

---

## Progress Status

| Status | Description |
|---|---|
| `Submitted` | Application has been submitted |
| `Emailed Back` | The company has responded by email |
| `Assessment` | Assessment, technical test, coding test, or similar stage |
| `HR Interview` | Interview with Human Resources |
| `User Interview` | Interview with hiring manager or user |
| `LGD` | Leaderless Group Discussion |
| `MCU` | Medical Check Up |
| `Offering` | Offer received |
| `Not Proceed` | Recruitment process stopped or vacancy closed |
| `Rejected` | Application was unsuccessful |

---

## Tech Stack

| Area | Technology |
|---|---|
| Structure | HTML5 |
| Styling | CSS3 |
| Application Logic | JavaScript |
| Data Storage | Browser localStorage |
| Charts | Chart.js |
| Data Exchange | CSV Import / Export |
| Development | VS Code |
| Version Control | Git & GitHub |

---

## Project Structure

```text
JobApplicationsTracker/
│
├── index.html
├── style.css
├── script.js
├── logo.png
├── README.md
│
└── images/
    ├── job_tracker_dashboard.png
    ├── job_tracker_chart.png
    ├── job_tracker_kanban.png
    ├── job_tracker_wishlist.png
    └── job_tracker_directory.png
```

---

## Data Storage

This application does not use a backend or external database.

Data is stored directly in the user's browser using:

```text
localStorage
```

This includes:

- Job applications
- Wishlist entries
- Company directory
- Theme preference
- Active view preference
- Sorting preferences

Because the data is browser-local, clearing browser storage may remove saved application data.

The CSV export feature can therefore also be used as a simple backup mechanism.

---

## CSV Import & Export

Application data can be exported to CSV for:

- Personal backup
- Data portability
- Spreadsheet analysis
- Moving data between sessions

Existing CSV files can also be imported back into the tracker.

---

## Running Locally

Clone the repository:

```bash
git clone https://github.com/Faiz-Aturr/JobApplicationsTracker.git
```

Navigate into the project:

```bash
cd JobApplicationsTracker
```

Then open:

```text
index.html
```

in a browser.

Alternatively, the project can be run using the **Live Server** extension in VS Code.

No package installation or build process is required.

---

## Privacy

The application is designed as a client-side personal productivity tool.

Application data is stored in the browser and is not automatically sent to an external server.

> Note: Browser storage is device- and browser-specific. Users should export important application data periodically if they want an additional backup.

---

## Background

This project originally started as a personal tool for organizing job applications during the job-search process.

As more features became useful in daily use, the tracker gradually expanded to include dashboards, recruitment-stage tracking, reminders, visualizations, wishlist management, company references, and CSV-based backup functionality.

The project demonstrates how a simple personal problem can be translated into a practical browser-based application using Vanilla JavaScript.

---

## Skills Demonstrated

- Vanilla JavaScript
- DOM manipulation
- Browser localStorage
- CRUD operations
- Data filtering and sorting
- Search functionality
- Pagination
- CSV parsing and export
- Data visualization
- Kanban-style interaction
- State management
- Responsive UI development
- Dark mode implementation
- Client-side data persistence
- Git and GitHub workflow

---

## Screenshots

### Dashboard

![Dashboard](images/job_tracker_dashboard.png)

### Application Analytics

![Charts](images/job_tracker_chart.png)

### Kanban Board

![Kanban](images/job_tracker_kanban.png)

### Wishlist

![Wishlist](images/job_tracker_wishlist.png)

### Company Directory

![Company Directory](images/job_tracker_directory.png)

---

## Disclaimer

The screenshots included in this repository use dummy data for portfolio demonstration purposes.

Any company names, job positions, links, notes, or recruitment records shown in the screenshots are fictional or used solely for demonstration.
