# BFHL API - SRM Full Stack Engineering Challenge

## Author

Hardik Shah
Email: [hs3684@srmist.edu.in](mailto:hs3684@srmist.edu.in)
Roll Number: RA2311032010029

---

## Live Demo

https://bfhl-api-e82u.onrender.com/
Note: The application is hosted on Render free tier. The first request may take a few seconds due to server cold start.

---

## Project Overview

This project is a full-stack implementation of the BFHL API challenge. It processes hierarchical relationships between nodes and returns structured insights including tree construction, cycle detection, depth calculation, invalid input handling, and duplicate edge detection.

---

## Tech Stack

Backend: Node.js, Express
Frontend: HTML, CSS, JavaScript
Deployment: Render

---

## API Endpoint

POST /bfhl

### Request Body

```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

---

## Response Structure

```json
{
  "user_id": "hardikshah_ddmmyyyy",
  "email_id": "hs3684@srmist.edu.in",
  "college_roll_number": "RA2311032010029",
  "hierarchies": [],
  "invalid_entries": [],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 0,
    "total_cycles": 0,
    "largest_tree_root": ""
  }
}
```

---

## Features and Logic

### Input Validation

* Accepts only format X->Y
* X and Y must be single uppercase letters
* Invalid entries are stored separately

### Duplicate Edge Handling

* First occurrence is used
* Subsequent duplicates are tracked

### Tree Construction

* Builds hierarchical tree structures
* Supports multiple independent trees
* Root is a node that never appears as a child

### Cycle Detection

* Detects cycles using depth-first search
* Cyclic groups return an empty tree and a has_cycle flag

### Depth Calculation

* Calculates the longest root-to-leaf path
* Example: A -> B -> C gives depth 3

### Multi-Parent Handling

* If a node has multiple parents, the first valid parent is used
* Additional parents are ignored

### Summary Generation

* Total number of trees
* Total number of cycles
* Root of the tree with maximum depth

---

## Sample Test Case

### Input

```
A->B, A->C, B->D, C->E, E->F, X->Y, Y->Z, Z->X, P->Q, Q->R, G->H, G->H, G->I, hello, 1->2, A->
```

### Expected Highlights

* Multiple trees detected
* One cycle detected
* Duplicate edges identified
* Invalid inputs listed

---

## How to Run Locally

```bash
npm install
npm run dev
```

Open in browser:
http://localhost:3000

---

## Deployment

The project is deployed on Render. The backend and frontend are served from the same Express application.

---

## Notes

* The API responds within acceptable time for up to 50 nodes
* Cross-origin requests are enabled using CORS
* The frontend dynamically renders API responses in a structured format
