\# BugBridge – Smart Software Bug Tracking System



BugBridge is a full-stack MERN application designed to help software development teams report, track, manage, and resolve software bugs through a professional dashboard.



\## Features



\### Authentication and Security

\- User registration and login.

\- Password hashing using bcrypt.

\- JWT-based authentication.

\- Protected bug management routes.

\- Login rate limiting to prevent repeated password guessing.

\- Bug ownership restrictions.



\### Bug Management

\- Create and report bugs.

\- View existing bug reports.

\- Update bug details.

\- Resolve bugs.

\- Delete bugs with ownership verification.

\- Input validation and error handling.



\### Dashboard

\- Professional dashboard interface.

\- Bug statistics and summary cards.

\- Interactive charts using Recharts.

\- Search and filter functionality.

\- Bug management table.

\- Export functionality.



\## Technology Stack



\*\*Frontend\*\*

\- React

\- Vite

\- JavaScript

\- CSS

\- Recharts

\- Lucide React



\*\*Backend\*\*

\- Node.js

\- Express.js

\- MongoDB

\- Mongoose

\- JWT

\- bcryptjs

\- express-rate-limit



\*\*Testing\*\*

\- Node.js Test Runner

\- API integration tests



\## Project Architecture



```text

BugBridge/

│

├── client/

│   ├── public/

│   ├── src/

│   │   ├── App.jsx

│   │   ├── App.css

│   │   └── ...

│   └── package.json

│

├── server/

│   ├── models/

│   ├── routes/

│   ├── middleware/

│   ├── test/

│   ├── server.js

│   └── package.json

│

├── .gitignore

└── README.md

```



\## Installation and Setup



\### 1. Clone the repository



```bash

git clone https://github.com/gandhambaby-maker/BugBridge.git

```



```bash

cd BugBridge

```



\### 2. Install frontend dependencies



```bash

cd client

npm install

```



\### 3. Install backend dependencies



Open another terminal:



```bash

cd server

npm install

```



\### 4. Configure environment variables



Create a `.env` file inside the `server` folder.



Add the following variables:



```env

PORT=5000

MONGO\_URI=your\_mongodb\_connection\_string

JWT\_SECRET=your\_secure\_jwt\_secret

TEST\_MONGO\_URI=your\_separate\_test\_database\_connection\_string

```



Replace the example values with your own credentials.



Do not upload your `.env` file or share database credentials publicly.



\### 5. Start the backend



Inside the server folder:



```bash

npm run dev

```



\### 6. Start the frontend



Inside the client folder:



```bash

npm run dev

```



Open the frontend URL displayed in the terminal, usually:



http://localhost:5173



\## Running Automated Tests



Inside the server folder, run:



```bash

npm test

```



The automated test suite covers:



\- User registration and login.

\- Password hashing.

\- Authentication and authorization.

\- Bug CRUD operations.

\- Input validation.

\- Bug ownership restrictions.

\- Legacy bug handling.

\- Login rate limiting.



\*\*Latest test result: 8 tests passed, 0 failed.\*\*



A separate MongoDB test database configured through `TEST\_MONGO\_URI` is required to run the tests.



\## Security Measures



\- Passwords are hashed before storage.

\- JWT authentication protects bug management APIs.

\- Only authorized owners can modify their bugs.

\- Login requests are rate-limited.

\- Backend input validation prevents invalid bug data.

\- Environment variables protect sensitive configuration.



\## Development Activities Using Code0



The following development activities were performed with the Code0 VS Code extension:



1\. \*\*Project Analysis:\*\* Reviewed the existing MERN architecture, application flow, and potential security improvements.

2\. \*\*Login Security:\*\* Implemented login rate limiting to reduce brute-force password guessing.

3\. \*\*Bug Ownership:\*\* Added ownership-based authorization to bug update and delete operations.

4\. \*\*Automated Testing:\*\* Developed API tests for authentication, bug management, validation, and security.

&#x20;  

\## Future Enhancements



\- Deploy the application to a cloud hosting platform.

\- Add role-based access control.

\- Introduce pagination for large bug lists.

\- Add team collaboration features.

\- Implement email notifications.



\## Author



Developed as a MERN Stack Software Developer Internship Assessment Project.



\*\*Project Name:\*\* BugBridge  

\*\*Repository:\*\* https://github.com/gandhambaby-maker/BugBridge

