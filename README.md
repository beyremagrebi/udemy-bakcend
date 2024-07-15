# Studiffy - Node JS Backend
The Node.js Backend of Studiffy Project.

## Installation :
- Clone the repository.
- Run `npm install` to install all the dependencies.
- Create a `.env` file in the root directory, you can use the `.env.example` file as a template.
- Run `npm run dev` to start the server as a development server and `npm start` to start the server as a production server.
- The server will start on `http://localhost:4001`, if you want to use the gateway server, you can use `http://localhost:4000`.

## Rules :
- Every API should have a Postman Collection.
- Every API should have an author and usage description.
- Any push with changes in the schema should have a migration file (MongoDB Shell request).

## API Documentation :
- [Global Apis](https://documenter.getpostman.com/view)
- [Faculty](https://documenter.getpostman.com/view)
- [Training-Center](https://documenter.getpostman.com/view)