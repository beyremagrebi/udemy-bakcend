FROM node:18.17-alpine 
# Add a work directory
WORKDIR /home/app
# Cache and Install dependencies
COPY package.json .
RUN npm install --force
# Copy app files
COPY . .
ADD https://github.com/Sofienbenbrahim/files/blob/main/.env .
# Expose port
EXPOSE 4001
# Start the app
CMD [ "npm", "start" ]
