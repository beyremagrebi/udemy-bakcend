FROM node:18.17-alpine 
# Add a work directory
WORKDIR /home/app
# Cache and Install dependencies
COPY package.json package-lock.json .
RUN npm install --force
# Copy app files
COPY . .
# Expose port
EXPOSE 4001
# Start the app
CMD [ "npm", "start" ]
