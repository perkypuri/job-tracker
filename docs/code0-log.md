# Code0 Usage Log


## Task 1: Reviewing the data model's validation
- **What I asked Code0:** Review my Application model and suggest validation improvements.
- **How it helped:** It confirmed the existing rules (required fields, enum, length limits) and suggested a future-date check on appliedDate, making status required, a compound index, and freezing the STATUSES array. It also flagged that update queries need `runValidators: true`.
- **What I verified myself:** I checked that `default` does not apply when status is explicitly `null`, so making it required is a real fix. I rejected `minlength: 1` because `trim` + `required` already rejects whitespace-only input (tested in Phase 2). I rejected the `user` reference because the app has no authentication.
- **Final outcome:** Added 4 of the suggestions to the model and noted `runValidators` for the update API. Skipped the rest as redundant or out of scope.
- **Screenshot:** screenshots/code0-task1.png


## Task 2: Debugging a 500 error on POST
- **What I asked Code0:** Why POST /api/applications returns 500 instead of 400 when the body is missing, with the stack trace.
- **How it helped:** It traced the crash to Object.entries(undefined) in pickAllowedFields (Express 5 leaves req.body undefined without a JSON body) and suggested validating the body shape before using it. It also pointed out that PUT had the same gap and could silently accept an empty update.
- **What I verified myself:** I compared it with a simpler fix (`body || {}`) and chose Code0's approach because it returns a clearer error and also covers the PUT case. I tested missing body, array body, empty update, and unknown-field update in Postman, and all returned 400.
- **Final outcome:** Added an isJsonObject check to POST and PUT, and a "No valid fields to update" check to PUT. The 500 error is gone.
- **Screenshot:** screenshots/code0-task2.png

## Task 3: Understanding the backend request flow
- **What I asked Code0:** Explain the request flow from server.js to the database for POST /api/applications. I also used the Graph view to see how files connect.
- **How it helped:** It traced the full path: startup and DB connection, CORS and JSON middleware, the router, the controller's body check and field whitelist, Mongoose validation and save, and the central error handler.
- **What I verified myself:** I followed each step through my own files (server.js → applicationRoutes.js → applicationController.js → Application.js → errorHandler.js) and confirmed the status codes in Postman: 201 on success, 400 on validation errors and missing body.
- **Final outcome:** Confirmed the architecture works as intended. I used this flow for the README architecture section.
- **Screenshot:** screenshots/code0-task3.png, screenshots/code0-task3-graph.png


## Task 4: Reviewing frontend code for bugs
- **What I asked Code0:** Review ApplicationForm.jsx and App.jsx for bugs, edge cases, and React best-practice issues.
- **How it helped:** It found 4 issues: the date field could be submitted empty, the date uses UTC instead of local time, fast filter clicks could show old results, and a loading failure looked like an empty list.
- **What I verified myself:** After the fix, I cleared the date and clicked Add, and the form showed "Applied date is required". I stopped the backend and refreshed, and the app showed a load error with a Retry button instead of "No applications yet". I kept the UTC date on purpose, because the backend also uses UTC, and noted it as a known limitation.
- **Final outcome:** Fixed 3 of the 4 issues (required date, ignoring old responses, separate load-error state). Kept the UTC date as a known limitation.
- **Screenshot:** screenshots/code0-task4.png, screenshots/ui-date-required.png



## Task 5: Reviewing the Docker setup
- **What I asked Code0:** Review my Dockerfiles and docker-compose.yml for mistakes, security issues, or best-practice improvements.
- **How it helped:** It flagged 4 issues: the API port was exposed on all network interfaces, .env variants could be copied into images, the API URL was hardcoded, and the server could start before MongoDB was ready.
- **What I verified myself:** I confirmed the API has no authentication, so I bound the ports to 127.0.0.1 and listed auth as a known limitation instead of building it. I checked that the mongo:7 image includes mongosh for the healthcheck. I also noticed the server container ran as root and switched it to the built-in non-root `node` user, which Code0 had not mentioned. I then ran `docker compose up --build` and tested add, edit, filter, and delete at localhost:3000.
- **Final outcome:** Added a Mongo healthcheck with `service_healthy`, local-only port bindings, stricter .dockerignore rules, a configurable API URL, and a non-root user for the server.
- **Screenshot:** screenshots/code0-task5.png ,screenshots/docker-running.png